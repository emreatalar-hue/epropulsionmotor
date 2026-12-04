import next from 'eslint-config-next';

const config = [...next, { ignores: ['test/**', '.next/**', 'out/**'] }];
export default config;
