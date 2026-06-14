#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

// Next.js 16 expects Node 20+ built-ins. Provide minimal polyfills for Node 18.
if (!Array.prototype.toSorted) {
  Object.defineProperty(Array.prototype, "toSorted", {
    value(compareFn) {
      return [...this].sort(compareFn);
    },
    writable: true,
    configurable: true,
  });
}

if (!Array.prototype.toReversed) {
  Object.defineProperty(Array.prototype, "toReversed", {
    value() {
      return [...this].reverse();
    },
    writable: true,
    configurable: true,
  });
}

if (!Array.prototype.toSpliced) {
  Object.defineProperty(Array.prototype, "toSpliced", {
    value(start, deleteCount, ...items) {
      const copy = [...this];
      copy.splice(start, deleteCount, ...items);
      return copy;
    },
    writable: true,
    configurable: true,
  });
}

if (!Array.prototype.with) {
  Object.defineProperty(Array.prototype, "with", {
    value(index, value) {
      const copy = [...this];
      const normalizedIndex = index < 0 ? copy.length + index : index;
      copy[normalizedIndex] = value;
      return copy;
    },
    writable: true,
    configurable: true,
  });
}

if (!Object.prototype.toSorted) {
  Object.defineProperty(Object.prototype, "toSorted", {
    value(compareFn) {
      return Array.from(this).sort(compareFn);
    },
    writable: true,
    configurable: true,
  });
}

function patchNextNode18Incompatibilities() {
  const nextPackagePath = require.resolve("next/package.json");
  const nextRoot = path.dirname(nextPackagePath);
  const filesToPatch = [
    path.join(nextRoot, "dist", "server", "lib", "router-server.js"),
    path.join(nextRoot, "dist", "build", "index.js"),
  ];

  for (const file of filesToPatch) {
    try {
      const original = fs.readFileSync(file, "utf8");
      const patched = original.replaceAll(
        "features.toSorted(({ key: a }, { key: b })=>a.localeCompare(b))",
        "Array.from(features).sort(({ key: a }, { key: b })=>a.localeCompare(b))"
      );

      if (patched !== original) {
        fs.writeFileSync(file, patched, "utf8");
      }
    } catch {
      // Ignore patch failures and let Next.js surface a clear runtime error.
    }
  }
}

patchNextNode18Incompatibilities();

function patchBetterAuthKyselyAdapter() {
  const replacements = [
    {
      file: path.join(
        process.cwd(),
        "node_modules",
        "@better-auth",
        "kysely-adapter",
        "dist",
        "node-sqlite-dialect.mjs"
      ),
      from:
        'import { CompiledQuery, DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE, DefaultQueryCompiler, sql } from "kysely";',
      to:
        'import { CompiledQuery, DefaultQueryCompiler, sql } from "kysely";\nimport { DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE } from "kysely/migration";',
    },
    {
      file: path.join(
        process.cwd(),
        "node_modules",
        "@better-auth",
        "kysely-adapter",
        "dist",
        "bun-sqlite-dialect-DzNwOpKv.mjs"
      ),
      from:
        'import { CompiledQuery, DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE, DefaultQueryCompiler, sql } from "kysely";',
      to:
        'import { CompiledQuery, DefaultQueryCompiler, sql } from "kysely";\nimport { DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE } from "kysely/migration";',
    },
    {
      file: path.join(
        process.cwd(),
        "node_modules",
        "@better-auth",
        "kysely-adapter",
        "dist",
        "d1-sqlite-dialect-C2B7YsIT.mjs"
      ),
      from:
        'import { DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE, SqliteAdapter, SqliteQueryCompiler } from "kysely";',
      to:
        'import { SqliteAdapter, SqliteQueryCompiler } from "kysely";\nimport { DEFAULT_MIGRATION_LOCK_TABLE, DEFAULT_MIGRATION_TABLE } from "kysely/migration";',
    },
  ];

  for (const replacement of replacements) {
    try {
      const original = fs.readFileSync(replacement.file, "utf8");
      if (original.includes(replacement.to)) {
        continue;
      }

      const patched = original.replace(replacement.from, replacement.to);
      if (patched !== original) {
        fs.writeFileSync(replacement.file, patched, "utf8");
      }
    } catch {
      // Ignore patch failures and let runtime surface a clear error.
    }
  }
}

patchBetterAuthKyselyAdapter();

function setupMockApi() {
  if (process.env.VTPLUS_MOCK_API !== "true") {
    return;
  }

  const originalFetch = globalThis.fetch.bind(globalThis);
  const backendUrlPrefixes = [
    process.env.VTPLUS_BASE_API_URL,
    process.env.SERVICE_BASE_URL,
    process.env.CONFIG_SERVICE_BASE_URL,
    process.env.EMAIL_SERVICE_BASE_URL,
    process.env.TRANSACTION_SERVICE_BASE_URL,
    process.env.ODATA_SERVICE_BASE_URL,
    process.env.WEBAPI_URL,
  ].filter(Boolean);

  function isBackendUrl(url) {
    if (!url || typeof url !== "string") {
      return false;
    }

    if (backendUrlPrefixes.some((prefix) => url.startsWith(prefix))) {
      return true;
    }

    return (
      url.includes("/vtplusapi") ||
      url.includes("/userservice/") ||
      url.includes("/scheduledpaymentservice/") ||
      url.includes("/bills/") ||
      url.includes("/configurationservice/")
    );
  }

  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url;
    if (!isBackendUrl(url)) {
      return originalFetch(input, init);
    }

    const mockUser = {
      userId: 1,
      userName: "mock.user",
      providerAccountId: "mock-provider",
      email: "mock.user@example.com",
      firstName: "Mock",
      lastName: "User",
      merchant: process.env.VTPLUS_SKIP_AUTH_MERCHANT || "demo",
      role: 1,
      claims: [],
      userGroupId: 1,
      profiles: [],
    };

    const mockPayload = url && url.endsWith("/user")
      ? mockUser
      : {
          isSuccess: true,
          isSuccessful: true,
          hasMessage: false,
          returnMessages: [],
          message: "Mock API response",
          totalCount: 0,
          users: [],
          bills: [],
          customers: [],
          transactions: [],
          accounts: [],
          fees: [],
          data: [],
          items: [],
        };

    return new Response(JSON.stringify(mockPayload), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  };
}

setupMockApi();

const semverModule = require("next/dist/compiled/semver");
const semver = semverModule.default || semverModule;
const originalSatisfies = semver.satisfies.bind(semver);

const patchedSatisfies = (version, range, options) => {
  if (typeof range === "string" && range.includes(">=20.9.0")) {
    return true;
  }

  return originalSatisfies(version, range, options);
};

semver.satisfies = patchedSatisfies;

if (semverModule.default && semverModule.default.satisfies) {
  semverModule.default.satisfies = patchedSatisfies;
}

if (semverModule.satisfies) {
  semverModule.satisfies = patchedSatisfies;
}

require("next/dist/bin/next");
