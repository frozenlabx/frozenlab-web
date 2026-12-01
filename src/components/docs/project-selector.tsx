'use client';

import * as React from 'react';
import Link from 'next/link';
import { AppImage as Image } from '@/components/ui/image';
import { usePathname } from 'next/navigation';
import { ChevronDown, Check } from 'lucide-react';
import { getAllProjects } from '@/config/projects';
import { localizeDocsHref, stripLocalePrefix } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { cn } from '@/lib/utils';

interface ProjectSelectorProps {
  locale?: string;
}

export function ProjectSelector({ locale }: ProjectSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const projects = getAllProjects();
  const { locale: detectedLocale, canonicalPath } = stripLocalePrefix(pathname);
  const activeLocale = locale ?? detectedLocale;
  const dict = getUiDictionary(activeLocale);

  // Determine current active project based on canonical URL path (/docs/[project-slug]/...)
  const currentProject =
    projects.find(
      (p) =>
        canonicalPath === `/docs/${p.slug}` ||
        canonicalPath.startsWith(`/docs/${p.slug}/`),
    ) ?? projects[0];

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative mb-4 w-full">
      <div className="text-muted-foreground mb-1.5 px-1 font-mono text-[11px] tracking-wider uppercase">
        {dict.docs.scopeLabel}
      </div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="border-border bg-card/80 hover:border-frozen-cyan/50 hover:bg-frozen-secondary/50 flex w-full items-center justify-between rounded-lg border p-2.5 text-left text-sm shadow-sm transition-all"
        aria-expanded={open}
        aria-label={dict.docs.selectProjectAriaLabel}
      >
        <div className="flex items-center gap-2.5 truncate">
          {currentProject?.logo && (
            <div className="border-border bg-frozen-secondary relative flex h-6 w-6 shrink-0 items-center justify-center rounded border p-1">
              <Image
                src={currentProject.logo}
                alt={`${currentProject.name} logo`}
                width={18}
                height={18}
              />
            </div>
          )}
          <div className="truncate">
            <div className="text-foreground truncate text-xs font-semibold">
              {currentProject?.name}
            </div>
            <div className="text-muted-foreground truncate text-[10px]">
              {currentProject
                ? (dict.projectsPage.categories[currentProject.category] ??
                  currentProject.category)
                : ''}
            </div>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'text-muted-foreground ml-2 h-4 w-4 shrink-0 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-in fade-in-50 zoom-in-95 border-border bg-popover/95 absolute top-full right-0 left-0 z-50 mt-1.5 space-y-1 rounded-lg border p-1.5 shadow-xl backdrop-blur-xl duration-150">
            {projects.map((project) => {
              const isActive = project.id === currentProject?.id;
              return (
                <Link
                  key={project.id}
                  href={localizeDocsHref(project.docsUrl, activeLocale)}
                  className={cn(
                    'flex items-center justify-between rounded-md p-2 text-xs transition-colors',
                    isActive
                      ? 'bg-frozen-secondary text-frozen-cyan font-semibold'
                      : 'text-foreground/90 hover:bg-muted hover:text-foreground',
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    <div className="border-border bg-card/60 relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border shadow-sm">
                      <Image
                        src={project.logo}
                        alt=""
                        width={18}
                        height={18}
                        className="h-full w-full rounded object-contain"
                      />
                    </div>
                    <div className="truncate">
                      <div className="font-medium">{project.name}</div>
                      <div className="text-muted-foreground/80 text-[10px]">
                        {dict.projectsPage.categories[project.category] ??
                          project.category}
                      </div>
                    </div>
                  </div>
                  {isActive && (
                    <Check className="text-frozen-cyan ml-2 h-3.5 w-3.5 shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
