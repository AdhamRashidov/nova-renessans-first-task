import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 38" aria-hidden="true" {...props}>
      <rect width="38" height="38" rx="7" fill="#006afb" />
      <path
        fill="#fff"
        d="M16.2 10.5H26l-1.2 4h-7.3c-.9 0-1.4.4-1.4 1s.4.9 1.2 1.1l5 1.2c2.3.6 3.2 1.8 3.2 3.7 0 3.3-2.3 5.5-6 5.5h-8l1.1-4h7.3c.9 0 1.4-.4 1.4-1s-.4-.9-1.2-1.1l-5-1.2c-2.2-.6-3.2-1.8-3.2-3.7 0-3.3 2.1-5.5 4.3-5.5Z"
      />
    </svg>
  );
}
