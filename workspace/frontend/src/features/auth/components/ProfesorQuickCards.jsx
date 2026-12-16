// Anchored to REQ-AUTH-010
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Building2, CalendarDays, Dumbbell, Users } from 'lucide-react'
import { HStack } from '@/components/ui/HStack'

export function ProfesorQuickCards({ alumnosActivosCount = null } = {}) {
  const alumnosLabel =
    typeof alumnosActivosCount === 'number'
      ? `${alumnosActivosCount} ${alumnosActivosCount === 1 ? 'activo' : 'activos'}`
      : 'Ver alumnos →'

  const quickCards = [
    { title: 'Alumnos', desc: 'Gestionar fichas y altas', icon: Users, to: '/profesor/alumnos', cta: alumnosLabel },
    { title: 'Gimnasios', desc: 'Sedes y equipamiento', icon: Building2, to: '/profesor/gimnasios', cta: 'Ver sedes →' },
    { title: 'Ejercicios', desc: 'Catálogo de movimientos', icon: Dumbbell, to: '/profesor/ejercicios', cta: 'Ver catálogo →' },
    { title: 'Rutinas', desc: 'Armador semanal por día', icon: CalendarDays, to: '/profesor/rutinas', cta: 'Armar rutinas →' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {quickCards.map((card) => {
        const Icon = card.icon
        return (
          <Link key={card.title} to={card.to} className="group">
            <Card className="h-full border-border bg-card/80 hover:border-primary/50 transition-all hover:shadow-md hover:shadow-primary/5">
              <CardHeader className="pb-2">
                <HStack justify="between">
                  <CardTitle className="text-base font-bold group-hover:text-primary transition-colors">
                    {card.title}
                  </CardTitle>
                  <Icon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </HStack>
                <CardDescription className="text-xs">{card.desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="text-xs font-semibold text-primary">{card.cta}</span>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
