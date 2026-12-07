import {getDictionary,type Locale} from './i18n';
export function getServices(locale:Locale='ka'){return getDictionary(locale).services;}
export const services=getServices();
export type Service=typeof services[number];
