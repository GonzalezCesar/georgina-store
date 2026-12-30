import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function IconBase({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      width="20"
      height="20"
      {...props}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </IconBase>
);

export const HeartIcon = ({ filled, ...props }: IconProps & { filled?: boolean }) => (
  <IconBase {...props} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7.2-4.4-9-9.2C1.7 7.3 4 4.5 7.1 4.5c1.9 0 3.4 1 4.9 2.8 1.5-1.8 3-2.8 4.9-2.8 3.1 0 5.4 2.8 4.1 6.3C19.2 15.6 12 20 12 20Z" />
  </IconBase>
);

export const BagIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5.5 8h13l1 12h-15l1-12Z" />
    <path d="M9 9V7a3 3 0 0 1 6 0v2" />
  </IconBase>
);

export const WhatsAppIcon = (props: IconProps) => (
  <IconBase {...props} strokeWidth="1.5">
    <path d="M20 11.6a8 8 0 0 1-11.9 7L4 20l1.4-3.9A8 8 0 1 1 20 11.6Z" />
    <path d="M8.7 8.4c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.5l.6 1.4c.1.3 0 .5-.2.7l-.5.5c.5 1 1.3 1.8 2.3 2.2l.5-.6c.2-.2.4-.2.6-.1l1.4.7c.3.1.4.3.4.6 0 .8-.6 1.5-1.4 1.5-2.9 0-5.3-2.4-5.3-5.3 0-.6.1-1.2.3-1.6Z" />
  </IconBase>
);

export const FilterIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 6h16M7 12h10M10 18h4" />
  </IconBase>
);

export const ListIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M8 6h12M8 12h12M8 18h12" />
    <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
  </IconBase>
);

export const PaletteIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 3a9 9 0 1 0 0 18h1.1a2.2 2.2 0 0 0 1.6-3.8 2 2 0 0 1 1.5-3.3H18a3 3 0 0 0 3-3C21 6.7 17 3 12 3Z" />
    <circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="11.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="9" r="1.1" fill="currentColor" stroke="none" />
  </IconBase>
);

export const GridIcon = (props: IconProps) => (
  <IconBase {...props}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <rect x="14" y="14" width="6" height="6" rx="1" />
  </IconBase>
);

export const ChevronDownIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m6 9 6 6 6-6" />
  </IconBase>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m15 5-7 7 7 7" />
  </IconBase>
);

export const ChevronRightIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m9 5 7 7-7 7" />
  </IconBase>
);

export const PlusIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 5v14M5 12h14" />
  </IconBase>
);

export const MinusIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 12h14" />
  </IconBase>
);

export const TrashIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </IconBase>
);

export const EditIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
    <path d="m14 6 4 4" />
  </IconBase>
);

export const MenuIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </IconBase>
);

export const CloseIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </IconBase>
);

export const LogOutIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M14 5H6v14h8M18 12H9M13 8l4 4-4 4" />
  </IconBase>
);

export const DashboardIcon = (props: IconProps) => (
  <IconBase {...props}>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="4" rx="1.5" />
    <rect x="13" y="10" width="7" height="10" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
  </IconBase>
);

export const PackageIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </IconBase>
);

export const OrdersIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M6 4h12v16l-3-2-3 2-3-2-3 2V4Z" />
    <path d="M9 8h6M9 12h6" />
  </IconBase>
);

export const TagsIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 5h7l9 9-6 6-9-9V5Z" />
    <circle cx="8.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
  </IconBase>
);

export const ArrowRightIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </IconBase>
);

export const CheckIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m5 12 4.5 4.5L19 7" />
  </IconBase>
);

export const EyeIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </IconBase>
);

export const CursorClickIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m5 4 14 6-6 2-2 6-6-14Z" />
    <path d="m14 14 4 4" />
  </IconBase>
);

export const StarIcon = ({ filled, ...props }: IconProps & { filled?: boolean }) => (
  <IconBase {...props} fill={filled ? 'currentColor' : 'none'}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
  </IconBase>
);

export const UploadIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 16V4M7 9l5-5 5 5M5 16v3h14v-3" />
  </IconBase>
);

export const GripIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="9" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="18" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="18" r="1" fill="currentColor" stroke="none" />
  </IconBase>
);

export const ExternalIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v5H5V6h5" />
  </IconBase>
);

export const CreditCardIcon = (props: IconProps) => (
  <IconBase {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 10h18M7 15h4" />
  </IconBase>
);

export const EuroIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M17 5.5A7 7 0 0 0 7 12a7 7 0 0 0 10 6.5M4 10h9M4 14h9" />
  </IconBase>
);

export const SparkleIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 3c.6 4.4 3.6 7.4 8 8-4.4.6-7.4 3.6-8 8-.6-4.4-3.6-7.4-8-8 4.4-.6 7.4-3.6 8-8Z" />
  </IconBase>
);
