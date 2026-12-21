/**
 * Product icons: thin wrappers over the single icon family of the design system
 * (Lucide — see src/ds/icons.ts). All icons are decorative: meaning is always carried
 * by adjacent text, so every icon is aria-hidden and focus-inert. Domain icons that are
 * not part of the shared ICONS map (radar, verdict marks, mail) live here so call sites
 * keep one import and every glyph keeps the shared 24px grid and 1.75 stroke.
 */
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  CornerUpLeft,
  CornerUpRight,
  Diamond,
  Download,
  Eye,
  Flag,
  Lock,
  Menu,
  Minus,
  Paperclip,
  Pause,
  Pencil,
  Play,
  Send,
  Square,
  Star,
  Tag,
  Trash2,
  Triangle,
  Users,
  Clock,
  ChevronDown,
  CircleAlert,
  CircleHelp,
  CircleMinus,
  ExternalLink,
  Mail,
  Radar,
  Search,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Smartphone,
  Phone,
  MessageCircle,
  Globe,
  QrCode,
  Compass,
  BookOpen,
  Sparkles,
  X,
  type LucideIcon
} from 'lucide-react';
import { ICON_STROKE } from '../ds';

type IconProps = { className?: string };

const make =
  (Glyph: LucideIcon) =>
  ({ className }: IconProps) => (
    <Glyph aria-hidden="true" focusable="false" strokeWidth={ICON_STROKE} size={24} className={className} />
  );

export const RadarIcon = make(Radar);
export const UploadIcon = make(Upload);
export const SearchIcon = make(Search);
export const CloseIcon = make(X);
export const ScanSearchIcon = make(ScanSearch);
export const ShieldCheckIcon = make(ShieldCheck);
export const RiskIcon = make(ShieldAlert);
export const SuspiciousIcon = make(CircleAlert);
export const NeutralIcon = make(CircleMinus);
export const UnknownIcon = make(CircleHelp);
export const MailIcon = make(Mail);
export const ArrowLeftIcon = make(ArrowLeft);
export const ExternalIcon = make(ExternalLink);
export const ArrowRightIcon = make(ArrowRight);
export const CheckIcon = make(Check);
export const CircleIcon = make(Circle);
export const DiamondIcon = make(Diamond);
export const MinusIcon = make(Minus);
export const TriangleIcon = make(Triangle);
export const EyeIcon = make(Eye);
export const DownloadIcon = make(Download);
export const LockIcon = make(Lock);
export const MenuIcon = make(Menu);
export const PencilIcon = make(Pencil);
export const TagIcon = make(Tag);
export const UsersIcon = make(Users);
export const SquareIcon = make(Square);
export const StarIcon = make(Star);
export const ArchiveIcon = make(Archive);
export const FlagIcon = make(Flag);
export const TrashIcon = make(Trash2);
export const ClockIcon = make(Clock);
export const PaperclipIcon = make(Paperclip);
export const ReplyIcon = make(CornerUpLeft);
export const ForwardIcon = make(CornerUpRight);
export const ChevronDownIcon = make(ChevronDown);
export const PlayIcon = make(Play);
export const PauseIcon = make(Pause);
export const SendIcon = make(Send);
export const SmartphoneIcon = make(Smartphone);
export const PhoneIcon = make(Phone);
export const MessageIcon = make(MessageCircle);
export const GlobeIcon = make(Globe);
export const QrIcon = make(QrCode);
export const CompassIcon = make(Compass);
export const BookIcon = make(BookOpen);
export const SparklesIcon = make(Sparkles);
