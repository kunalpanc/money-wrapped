/**
 * MONEY PERSONALITIES — safe to edit!
 *
 * Each personality has a rule: a number we measure from your spending (the "metric")
 * and a threshold. Your score for a personality is metric ÷ threshold.
 * The personality with the highest score wins, as long as the score is at least 1.
 * If nothing reaches 1, you get the fallback (the last one, The Quiet Saver).
 *
 * Available metrics (all shares are 0 to 1 of your total spending):
 *   deliveryShare     food delivery share
 *   deliveryOrders    number of food delivery orders
 *   subscriptionCount number of recurring subscriptions found
 *   weekendShare      share spent on Saturdays and Sundays (an average person is about 0.3)
 *   coffeeVisits      number of coffee shop purchases
 *   travelShare       travel share
 *   onlineShare       online shopping share
 *   nightOutShare     restaurants + bars share
 *   groceryShare      groceries share
 *
 * Nice/savage wording for each personality goes in copy.ts (Milestone 4).
 */
export type PersonalityMetric =
  | 'deliveryShare' | 'deliveryOrders' | 'subscriptionCount' | 'weekendShare' | 'coffeeVisits'
  | 'travelShare' | 'onlineShare' | 'nightOutShare' | 'groceryShare'

export interface Personality {
  id: string
  name: string
  description: string
  metric?: PersonalityMetric
  threshold?: number
}

export const PERSONALITIES: Personality[] = [
  { id: 'doordash-diplomat', name: 'The DoorDash Diplomat', description: 'Why go to the restaurant when the restaurant can come to you?', metric: 'deliveryShare', threshold: 0.1 },
  { id: 'subscription-hoarder', name: 'The Subscription Hoarder', description: 'Every app, every service, every free trial that quietly became paid.', metric: 'subscriptionCount', threshold: 7 },
  { id: 'weekend-warrior', name: 'The Weekend Warrior', description: 'Monday to Friday, quiet. Saturday and Sunday, the wallet comes out.', metric: 'weekendShare', threshold: 0.45 },
  { id: 'caffeine-loyalist', name: 'The Caffeine Loyalist', description: 'Your barista knows your order. And your name. And your life story.', metric: 'coffeeVisits', threshold: 120 },
  { id: 'jet-setter', name: 'The Jet Setter', description: 'Home is wherever the boarding pass says.', metric: 'travelShare', threshold: 0.18 },
  { id: 'cart-commander', name: 'The Cart Commander', description: '“Add to cart” is basically your cardio.', metric: 'onlineShare', threshold: 0.2 },
  { id: 'main-character', name: 'The Main Character', description: 'Dinners, drinks, brunches. If there’s a table, you’re at it.', metric: 'nightOutShare', threshold: 0.25 },
  { id: 'home-chef', name: 'The Home Chef', description: 'The grocery store is your happy place.', metric: 'groceryShare', threshold: 0.3 },
  // Fallback: keep this one last, with no metric.
  { id: 'quiet-saver', name: 'The Quiet Saver', description: 'No wild habits, no chaos. Your wallet sleeps well at night.' },
]
