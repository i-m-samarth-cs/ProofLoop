import type { NextConfig } from 'next';
import { resolve } from 'node:path';
const nextConfig:NextConfig={
  poweredByHeader:false,
  outputFileTracingRoot:resolve('.'),
  turbopack:{root:resolve('.')},
  async headers(){return [{source:'/:path*',headers:[
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
    {key:'Content-Security-Policy',value:"object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"}
  ]}];}
};
export default nextConfig;
