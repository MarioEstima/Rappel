const pt = 'pt-PT';
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const isSameDay = (first: Date, second: Date) => startOfDay(first) === startOfDay(second);
export const weekday = (date: Date) => new Intl.DateTimeFormat(pt, { weekday: 'long' }).format(date);
export const shortWeekday = (date: Date) => new Intl.DateTimeFormat(pt, { weekday: 'short' }).format(date).replace('.', '');
export const formatDate = (date: Date) => new Intl.DateTimeFormat(pt, { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
export const formatTime = (date: Date) => new Intl.DateTimeFormat(pt, { hour: '2-digit', minute: '2-digit' }).format(date);
