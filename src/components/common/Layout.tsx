import { Outlet, NavLink } from 'react-router-dom'
import { ImageIcon, Palette, Eraser, Github, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useThemeStore } from '@/stores/themeStore'
import { Button } from '@/components/ui/button'

const navItems = [
  { to: '/converter', label: 'Converter', icon: ImageIcon, shortLabel: 'Convert' },
  { to: '/svg-editor', label: 'SVG Editor', icon: Palette, shortLabel: 'SVG' },
  { to: '/background-remover', label: 'Background Remover', icon: Eraser, shortLabel: 'BG Remove' },
]

export function Layout() {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center">
              <h1 className="text-lg sm:text-xl font-bold mr-4 sm:mr-8">
                <span className="hidden sm:inline">Image Editor</span>
                <span className="sm:hidden">ImgEdit</span>
              </h1>
              <nav className="flex gap-0.5 sm:gap-1">
                {navItems.map(({ to, label, shortLabel, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                      )
                    }
                    title={label}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{label}</span>
                    <span className="md:hidden">{shortLabel}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-4 sm:py-6">
        <Outlet />
      </main>
      <footer className="border-t bg-card mt-auto">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Image Editor - Free browser-based tools</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Source</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
