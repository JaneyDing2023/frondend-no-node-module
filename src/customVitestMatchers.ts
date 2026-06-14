/* eslint-disable @typescript-eslint/no-explicit-any */
export {};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Vi {
    interface Assertion {
      vegaToBeRequired(): void;

      vegaToHaveColor(color: string): void;

      vegaToHaveIcon(icon: string): void;
    }
  }
}

export function vegaToBeRequired(this: any, received: HTMLElement) {
  const isRequired =
    received.hasAttribute("required") &&
    received.getAttribute("required") !== "false";

  return {
    pass: isRequired,
    message: () => {
      const is = isRequired ? "is" : "is not";
      return [
        this.utils.matcherHint(
          `${this.isNot ? ".not" : ""}.toBeRequired`,
          "element",
          ""
        ),
        "",
        `Received element ${is} required:`,
        `  ${this.utils.printReceived(received.cloneNode(false))}`,
      ].join("\n");
    },
  };
}

export function vegaToHaveColor(
  this: any,
  received: HTMLElement,
  color: string
) {
  const hasColor =
    received.hasAttribute("color") && received.getAttribute("color") === color;

  return {
    pass: hasColor,
    message: () => {
      const has = hasColor ? "has" : "does not have";
      return [
        this.utils.matcherHint(
          `${this.isNot ? ".not" : ""}.vegaToHaveColor`,
          "element",
          ""
        ),
        "",
        `Received element ${has} color ${color}:`,
        `  ${this.utils.printReceived(received.cloneNode(false))}`,
      ].join("\n");
    },
  };
}

export function vegaToHaveIcon(this: any, received: HTMLElement, icon: string) {
  const hasIcon =
    received.hasAttribute("icon") && received.getAttribute("icon") === icon;

  return {
    pass: hasIcon,
    message: () => {
      const has = hasIcon ? "has" : "does not have";
      return [
        this.utils.matcherHint(
          `${this.isNot ? ".not" : ""}.vegaToHaveIcon`,
          "element",
          ""
        ),
        "",
        `Received element ${has} icon ${icon}:`,
        `  ${this.utils.printReceived(received.cloneNode(false))}`,
      ].join("\n");
    },
  };
}
