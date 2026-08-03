import type { Deck } from '../types'

// PLACEHOLDER deck — replace with the real SAA question bank (follow-up project).
// These two questions exist only to make the multiple-choice flow verifiable end-to-end.
export const placeholderDeck: Deck = [
  {
    id: 'q-placeholder-01',
    domain: 'Networking',
    prompt:
      'Which AWS component allows resources in a private subnet to reach the internet for outbound traffic only, without exposing them to inbound connections?',
    options: [
      { text: 'NAT Gateway', isCorrect: true },
      { text: 'Internet Gateway', isCorrect: false },
      { text: 'VPC Peering', isCorrect: false },
      { text: 'Transit Gateway', isCorrect: false },
    ],
    explanation:
      'A NAT Gateway enables outbound-only internet access. An Internet Gateway allows both inbound and outbound traffic, which would expose the private resources.',
  },
  {
    id: 'q-placeholder-02',
    domain: 'Networking',
    prompt: 'Which statement about security groups is correct?',
    options: [
      { text: 'They are stateful, so return traffic is allowed automatically', isCorrect: true },
      { text: 'They are stateless, so every packet must be explicitly allowed', isCorrect: false },
      { text: 'They operate at the subnet level', isCorrect: false },
      { text: 'They only control outbound traffic', isCorrect: false },
    ],
    explanation:
      'Security groups are stateful: if inbound traffic is allowed, the return traffic is permitted automatically. Stateless filtering is the job of network ACLs.',
  },
]
