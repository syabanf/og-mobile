'use client';

import { useParams } from 'next/navigation';
import type { ComponentType } from 'react';
import { BadgeView, BillView, ClassView, ConsentView, EventView, NewsView, ProductView, RedemptionView, RegistrationView, TrainingView } from './kinds';
import { CoachView, PersonView, PlayerView } from './people';
import { GameView } from './game';
import { Missing } from './parts';

const VIEWS: Record<string, ComponentType<{ id: string }>> = {
  event: EventView, game: GameView, training: TrainingView, badge: BadgeView, coach: CoachView, class: ClassView, news: NewsView,
  product: ProductView, consent: ConsentView, bill: BillView, redemption: RedemptionView, registration: RegistrationView, player: PlayerView, person: PersonView
};

export default function View() {
  const { kind, id } = useParams<{ kind: string; id: string }>();
  const Kind = Object.hasOwn(VIEWS, kind) ? VIEWS[kind] : null;
  return Kind ? <Kind id={decodeURIComponent(id)} /> : <Missing kind={kind} />;
}
