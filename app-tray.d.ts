declare namespace JSX {
  interface IntrinsicElements {
    "app-tray": React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & AppTrayProps,
      HTMLElement
    >;
  }
}

interface AppTrayProps {
  env: string;
  size?: "large" | "medium" | "small" | "v-small" | "v-default";
  theme?: "light" | "dark";
}
