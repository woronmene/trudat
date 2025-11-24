export function canAccessBasicAnalytics(userLevel: string, isPollCreator: boolean, isAnonymousPoll: boolean): boolean {
  if (userLevel === 'bronze') return false;
  if (userLevel === 'silver') return isPollCreator;
  if (userLevel === 'gold') return isPollCreator;
  if (userLevel === 'platinum') return isPollCreator || isAnonymousPoll;
  return false;
}

export function canAccessAdvancedAnalytics(userLevel: string, isPollCreator: boolean, isAnonymousPoll: boolean): boolean {
  if (userLevel === 'bronze') return false;
  if (userLevel === 'silver') return false;
  if (userLevel === 'gold') return isPollCreator;
  if (userLevel === 'platinum') return isPollCreator || isAnonymousPoll;
  return false;
}