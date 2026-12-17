// Header controls: language, Tutor/Student view, theme, and the menu sheet.
// The inline script in Base.astro sets html[data-lang], html[data-mode] and the .dark class before
// first paint; the visible state here is driven by CSS from those, so nothing flashes before hydration.
import * as React from 'react';
import { BookOpen, GraduationCap, Menu, Monitor, Moon, Sun, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Bi = { bn: string; en: string };
export type NavLink = Bi & { href: string };
export type NavGroup = { title: Bi; links: NavLink[] };

const T = ({ bn, en }: Bi) => (bn === en ? <>{en}</> : <><span className="t-bn" lang="bn">{bn}</span><span className="t-en">{en}</span></>);

const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
const write = (k: string, v: unknown) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// html data-* attributes as React state (server: unknown, so no item looks chosen until CSS/hydration agree).
const subscribe = (fn: () => void) => {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang', 'data-mode', 'class'] });
  return () => mo.disconnect();
};
const useHtmlData = (k: 'lang' | 'mode') =>
  React.useSyncExternalStore(subscribe, () => document.documentElement.dataset[k] ?? '', () => '');
const setHtmlData = (k: 'lang' | 'mode', v: string) => { document.documentElement.dataset[k] = v; write(k, v); };

type Theme = 'light' | 'dark' | 'system';
const applyTheme = (t: Theme) => {
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
};

const ctl = 'h-10 min-w-10'; // 40px tap targets

function LangSwitch() {
  const lang = useHtmlData('lang');
  return (
    <ToggleGroup type="single" variant="outline" spacing={0} value={lang} aria-label="ভাষা / Language"
      onValueChange={(v) => v && setHtmlData('lang', v)}>
      <ToggleGroupItem value="bn" lang="bn" aria-label="বাংলা" className={`${ctl} px-2.5 [[data-lang=bn]_&]:bg-muted`}>বাংলা</ToggleGroupItem>
      <ToggleGroupItem value="en" aria-label="English" className={`${ctl} px-2.5 [[data-lang=en]_&]:bg-muted`}>EN</ToggleGroupItem>
    </ToggleGroup>
  );
}

function ViewSwitch() {
  const mode = useHtmlData('mode');
  return (
    <Button variant="outline" className={`${ctl} px-2.5 [[data-mode=student]_&]:bg-muted`} aria-pressed={mode ? mode === 'student' : undefined}
      title="শিক্ষক / শিক্ষার্থী ভিউ - Tutor / Student view"
      onClick={() => setHtmlData('mode', document.documentElement.dataset.mode === 'student' ? 'tutor' : 'student')}>
      <span className="contents [[data-mode=student]_&]:hidden"><GraduationCap /><T bn="শিক্ষক" en="Tutor" /></span>
      <span className="hidden [[data-mode=student]_&]:contents"><UserRound /><T bn="শিক্ষার্থী" en="Student" /></span>
    </Button>
  );
}

function ThemeSwitch() {
  const [theme, setTheme] = React.useState<Theme>('system');
  React.useEffect(() => setTheme(read('theme') ?? 'system'), []);
  const choose = (v: string) => { const t = v as Theme; setTheme(t); write('theme', t === 'system' ? null : t); applyTheme(t); };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative size-10">
          <Sun className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          <span className="sr-only">থিম / Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuRadioGroup value={theme} onValueChange={choose}>
          <DropdownMenuRadioItem value="light" className="min-h-10"><Sun /><T bn="আলো" en="Light" /></DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark" className="min-h-10"><Moon /><T bn="অন্ধকার" en="Dark" /></DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" className="min-h-10"><Monitor /><T bn="ডিভাইস অনুযায়ী" en="System" /></DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


function MenuSheet({ groups, path }: { groups: NavGroup[]; path: string }) {
  const on = current(groups.flatMap((g) => g.links), path);
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-10">
          <Menu /><span className="sr-only">মেনু / Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] gap-0 overflow-y-auto">
        <SheetHeader className="border-b">
          <SheetTitle><T bn="মেনু" en="Menu" /></SheetTitle>
          <SheetDescription className="sr-only">Site sections</SheetDescription>
        </SheetHeader>
        <nav className="flex flex-col gap-1 p-2" aria-label="Main">
          <a href="/" className="nav-link" aria-current={path === '/' ? 'page' : undefined}><T bn="সব ক্লাস আর বিষয়" en="All classes and subjects" /></a>
          {groups.map((g) => (
            <React.Fragment key={g.title.en}>
              <Separator className="my-2" />
              <p className="px-3 pt-1 pb-1 text-xs font-medium text-muted-foreground"><T {...g.title} /></p>
              {g.links.map((l) => (
                <a key={l.href} href={l.href} className="nav-link" aria-current={l.href === on ? 'page' : undefined}><T {...l} /></a>
              ))}
            </React.Fragment>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

// The deepest link that contains this page ("Overview" is a prefix of every track).
const current = (links: NavLink[], path: string) =>
  links.filter((l) => path.startsWith(l.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;

export default function SiteHeader({ groups, inline, path }: { groups: NavGroup[]; inline: NavLink[]; path: string }) {
  const on = current(inline, path);
  return (
    <div className="flex h-14 items-center gap-1.5 sm:gap-2">
      <a href="/" className="mr-auto flex h-10 shrink-0 items-center gap-2 rounded-lg pr-1 font-semibold tracking-tight">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground"><BookOpen className="size-4" /></span>
        <span className="hidden text-[15px] min-[400px]:inline">Home Tutor</span>
      </a>
      {inline.length > 0 && (
        <nav className="mr-2 hidden items-center gap-1 lg:flex" aria-label="Subject">
          {inline.map((l) => (
            <a key={l.href} href={l.href} className="nav-link h-9 text-sm" aria-current={l.href === on ? 'page' : undefined}><T {...l} /></a>
          ))}
        </nav>
      )}
      <LangSwitch />
      <ViewSwitch />
      <ThemeSwitch />
      <MenuSheet groups={groups} path={path} />
    </div>
  );
}
