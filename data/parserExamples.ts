/**
 * Walkthrough data for the PerkPulse demo. The texts are the examples that
 * ship in the live app, and the keys match the JSON it returns. Results are
 * scripted: each value either quotes a phrase in the text or is null because
 * the text does not say.
 */
export interface ParsedField {
  key: string;
  label: string;
  value: string | null;
  /** Exact phrase in the text this value came from. */
  source?: string;
}

export interface ParserExample {
  id: string;
  name: string;
  text: string;
  confidence: 'high' | 'medium';
  fields: ParsedField[];
}

export const parserExamples: ParserExample[] = [
  {
    id: 'dining',
    name: 'Dining credit',
    text: 'Earn up to $10 in monthly statement credits when you use your Amex Gold Card to pay for eligible purchases at Grubhub, The Cheesecake Factory, Goldbelly, Wine.com, and Five Guys.',
    confidence: 'high',
    fields: [
      { key: 'value_amount', label: 'Value', value: 'Up to $10', source: 'up to $10' },
      { key: 'frequency', label: 'Frequency', value: 'Monthly', source: 'monthly' },
      { key: 'benefit_type', label: 'Type', value: 'Statement credit', source: 'statement credits' },
      { key: 'issuer', label: 'Issuer', value: 'American Express', source: 'Amex' },
      { key: 'card_name', label: 'Card', value: 'Gold Card', source: 'Gold Card' },
      {
        key: 'merchant_restriction',
        label: 'Where to use',
        value: '5 named merchants',
        source: 'Grubhub, The Cheesecake Factory, Goldbelly, Wine.com, and Five Guys',
      },
      { key: 'requires_enrollment', label: 'Enrollment required', value: null },
    ],
  },
  {
    id: 'resy',
    name: 'Restaurant credit',
    text: 'Get up to $50 in statement credits semi-annually for eligible purchases made at Resy restaurants with your card.',
    confidence: 'medium',
    fields: [
      { key: 'value_amount', label: 'Value', value: 'Up to $50', source: 'up to $50' },
      { key: 'benefit_type', label: 'Type', value: 'Statement credit', source: 'statement credits' },
      { key: 'frequency', label: 'Frequency', value: 'Every six months', source: 'semi-annually' },
      { key: 'merchant_restriction', label: 'Where to use', value: 'Resy restaurants', source: 'Resy restaurants' },
      { key: 'issuer', label: 'Issuer', value: null },
      { key: 'card_name', label: 'Card', value: null },
      { key: 'requires_enrollment', label: 'Enrollment required', value: null },
    ],
  },
  {
    id: 'rotating',
    name: 'Rotating categories',
    text: 'Use your card to earn 5% back on rotating quarterly categories (up to $1,500 per quarter) after activation.',
    confidence: 'medium',
    fields: [
      { key: 'value_amount', label: 'Value', value: '5%', source: '5%' },
      { key: 'benefit_type', label: 'Type', value: 'Cash back', source: 'back' },
      { key: 'frequency', label: 'Frequency', value: 'Quarterly', source: 'quarterly' },
      { key: 'reset_rule', label: 'Limit', value: '$1,500 per quarter', source: 'up to $1,500 per quarter' },
      { key: 'requires_enrollment', label: 'Enrollment required', value: 'Yes', source: 'after activation' },
      { key: 'issuer', label: 'Issuer', value: null },
      { key: 'card_name', label: 'Card', value: null },
    ],
  },
];
