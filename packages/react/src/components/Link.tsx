import React, { ReactElement } from "react";
import { Navigation, NavigationContext } from "../contexts";

export interface LinkProps extends React.HTMLProps<HTMLAnchorElement> {
  skipDirtyFormCheck?: boolean;
}

export function buildLinkElement(
  {
    children,
    href,
    skipDirtyFormCheck = false,
    onClick: onClickProp,
    ...props
  }: LinkProps,
  { navigate }: Navigation,
  ref:
    | ((instance: HTMLAnchorElement | null) => void)
    | React.MutableRefObject<HTMLAnchorElement | null>
    | null
): ReactElement {
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Run any consumer-provided handler first.
    onClickProp?.(e);

    // Only intercept a plain primary-button click; let modified clicks
    // (⌘/ctrl/⇧/⌥) and target="_blank" fall through to native behaviour.
    if (
      href &&
      !e.defaultPrevented &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      (!props.target || props.target === "_self")
    ) {
      e.preventDefault();
      // eslint-disable-next-line no-void
      void navigate(href, { skipDirtyFormCheck });
    }
  };

  return (
    // `onClick` is placed after the spread so a consumer-supplied handler on `props` can't clobber our navigation handler.
    <a href={href || "#"} ref={ref} {...props} onClick={onClick}>
      {children}
    </a>
  );
}

// Allow overriding of the Link element implementation. This is used for Storybook
export const BuildLinkElement = React.createContext(buildLinkElement);

const Link = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    // eslint-disable-next-line react/no-unused-prop-types
    skipDirtyFormCheck?: boolean;
  }
>((props: LinkProps, ref): ReactElement => {
  const navigationContext = React.useContext(NavigationContext);
  const build = React.useContext(BuildLinkElement);

  return build(props, navigationContext, ref);
});

export default Link;
