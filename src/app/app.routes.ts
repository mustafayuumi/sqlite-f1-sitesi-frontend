import { Routes } from '@angular/router';
import { CalendarComponent } from './pages/calendar/calendar.component';
import { GrandPrixComponent } from './pages/grand-prix/grand-prix.component';
import { SessionCategoryComponent } from './pages/session-category/session-category.component';
import { DriversComponent } from './pages/drivers/drivers.component';
import { DriverProfileComponent } from './pages/driver-profile/driver-profile.component';
import { TeamsComponent } from './pages/teams/teams.component';
import { TeamProfileComponent } from './pages/team-profile/team-profile.component';
import { SeasonCommentsComponent } from './pages/season-comments/season-comments.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

export const routes: Routes = [
  { path: '', component: CalendarComponent },
  { path: 'grand-prix/:id', component: GrandPrixComponent },
  { path: 'qualifying', component: SessionCategoryComponent, data: { category: 'qualifying' } },
  { path: 'practice', component: SessionCategoryComponent, data: { category: 'practice' } },
  { path: 'drivers', component: DriversComponent },
  { path: 'drivers/:id', component: DriverProfileComponent },
  { path: 'teams', component: TeamsComponent },
  { path: 'teams/:id', component: TeamProfileComponent },
  { path: 'comments', component: SeasonCommentsComponent },
  { path: '**', component: NotFoundComponent },
];
