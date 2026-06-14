# Running the Dev server

First, install the node packages:

```bash
npm run install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:44349/vtplus](http://localhost:44349/vtplus) with your browser to see the result.

---

# Installing to Local IIS

First, run the standalone build

```bash
npm run build
```

Then, make sure you have a folder named `vtplus` within `c:\inetpub`

Configure your local IIS to have an App Pool similar to the below screenshots:

### App Pool:

- Name: vtplusclient
- .NET CLR Version: Unmanaged

### Application:

- Name: vtplus
- Virtual path: vtplus
- Physical path: `C:\inetpub\vtplus`

Once this is done, run the `deployLocalIIS.ps1` script within an Administrator Powershell prompt. The files should deploy.

After the Script Completes, navigate to `localhost/vtplus` and the app should be running.
