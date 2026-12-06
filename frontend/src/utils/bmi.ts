/** WHO adult BMI categories. `key` is the translation (bmi.<key>), `tone` maps to the tier colours. */
export function bmiCategory(bmi: number): { key: string; tone: 'low' | 'moderate' | 'high' } | null {
  if (!bmi) return null;
  if (bmi < 18.5) return { key: 'underweight', tone: 'moderate' };
  if (bmi < 25) return { key: 'healthy', tone: 'low' };
  if (bmi < 30) return { key: 'overweight', tone: 'moderate' };
  return { key: 'obesity', tone: 'high' };
}
