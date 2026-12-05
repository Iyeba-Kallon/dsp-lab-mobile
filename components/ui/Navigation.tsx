import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Href, Link, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import colors from '@/constants/colors.json';

interface Section {
  label: string;
  icon: string;
  screens: { label: string; href: Href }[];
}

const SECTIONS: Section[] = [
  {
    label: 'Generate',
    icon: 'M3 12C6 2 9 2 12 12S18 22 21 12',
    screens: [{ label: 'Generate', href: '/' }],
  },
  {
    label: 'Process',
    icon: 'M3 7H9C14 7 13 18 21 18',
    screens: [
      { label: 'Filter', href: '/filter' },
      { label: 'Mixer', href: '/mixer' },
    ],
  },
  {
    label: 'Explore',
    icon: 'M4 20V14M9.5 20V4M15 20V10M20 20V17',
    screens: [
      { label: 'Analyze', href: '/analyze' },
      { label: 'Aliasing', href: '/aliasing' },
      { label: 'Convolution', href: '/convolution' },
    ],
  },
  {
    label: 'Library',
    icon: 'M4 6H20M4 12H20M4 18H13',
    screens: [{ label: 'Library', href: '/library' }],
  },
];

function Icon({ path, color }: { path: string; color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d={path} stroke={color} strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

interface NavLinkProps {
  href: Href;
  selected: boolean;
  className: string;
  children: ReactNode;
}

function NavLink({ href, selected, className, children }: NavLinkProps) {
  // React Native's types have no aria-current, but react-native-web supports it.
  const currentPage = { 'aria-current': selected ? 'page' : undefined };

  return (
    <Link href={href} asChild>
      <Pressable {...currentPage} accessibilityState={{ selected }} className={className}>{children}</Pressable>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { top, left } = useSafeAreaInsets();

  return (
    <View role="navigation" style={{ paddingTop: top, paddingLeft: left }} className="hidden lg:flex border-r border-line">
      <View className="w-52 px-3 py-6">
        <View className="flex-row items-center gap-3 px-3 mb-4">
          <Icon path={SECTIONS[0].icon} color={colors.accent} />
          <Text className="font-strong text-lg text-ink">DSP Lab</Text>
        </View>
        {SECTIONS.map(({ label, screens }) => (
          <View key={label} className="mt-4">
            {screens.length > 1 && <Text className="px-3 mb-1 font-sans text-xs text-muted">{label}</Text>}
            {screens.map(screen => {
              const selected = screen.href === pathname;
              return (
                <NavLink
                  key={screen.label}
                  href={screen.href}
                  selected={selected}
                  className={`min-h-[44px] justify-center px-3 rounded-md ${selected ? 'bg-surface' : ''}`}
                >
                  <Text className={selected ? 'font-strong text-sm text-accent' : 'font-sans text-sm text-ink'}>
                    {screen.label}
                  </Text>
                </NavLink>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

export function TabBar() {
  const pathname = usePathname();
  const { bottom } = useSafeAreaInsets();

  return (
    <View role="navigation" style={{ paddingBottom: bottom }} className="flex-row lg:hidden border-t border-line bg-canvas">
      {SECTIONS.map(({ label, icon, screens }) => {
        const selected = screens.some(({ href }) => href === pathname);
        return (
          <NavLink key={label} href={screens[0].href} selected={selected} className="flex-1 items-center gap-1 py-2">
            <Icon path={icon} color={selected ? colors.accent : colors.muted} />
            <Text className={selected ? 'font-strong text-xs text-accent' : 'font-sans text-xs text-muted'}>{label}</Text>
          </NavLink>
        );
      })}
    </View>
  );
}

export function SectionTabs() {
  const pathname = usePathname();
  const section = SECTIONS.find(({ screens }) => screens.some(({ href }) => href === pathname));
  if (!section || section.screens.length === 1) return null;

  return (
    <View role="navigation" aria-label={section.label} className="flex-row lg:hidden px-1 border-b border-line">
      {section.screens.map(({ label, href }) => {
        const selected = href === pathname;
        return (
          <NavLink
            key={label}
            href={href}
            selected={selected}
            className={`min-h-[44px] justify-center px-3 border-b-2 ${selected ? 'border-accent' : 'border-transparent'}`}
          >
            <Text className={selected ? 'font-strong text-sm text-ink' : 'font-sans text-sm text-muted'}>{label}</Text>
          </NavLink>
        );
      })}
    </View>
  );
}
