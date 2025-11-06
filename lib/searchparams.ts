import { createParser, createSearchParamsCache, createSerializer, parseAsInteger, parseAsString } from 'nuqs/server';

const parseAsDateRange = createParser({
  parse: (value) => {
    if (typeof value !== 'string' || !value.includes(',')) {
      return { from: '', to: '' };
    }
    const [from, to] = value.split(',');
    return { from, to };
  },
  serialize: (value) => {
    if (typeof value !== 'object' || !value) {
      return '';
    }
    const { from = '', to = '' } = value;
    return `${from},${to}`;
  }
}).withDefault({ from: '', to: '' });

export const searchParams = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
  name: parseAsString,
  roles: parseAsString,
  categories: parseAsString,
  dateRange: parseAsDateRange,
  q: parseAsString,
  locationType: parseAsString,
  search: parseAsString,
  status: parseAsString,
  paymentMode: parseAsString
};

export const searchParamsCache = createSearchParamsCache(searchParams);
export const serialize = createSerializer(searchParams);
