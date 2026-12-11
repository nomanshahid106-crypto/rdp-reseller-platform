import {SandboxGateway} from './sandbox'; import {StripeGateway,OpayoGateway} from './stubs'; import {SafepayGateway} from './safepay';
export function activeGatewayName():string{return process.env.PAYMENT_GATEWAY||'sandbox';}
export function getGateway(name?:string):any{const p=name||activeGatewayName(); if(p==='stripe') return new StripeGateway(); if(p==='safepay') return new SafepayGateway(); if(p==='opayo') return new OpayoGateway(); return new SandboxGateway();}
export {calcFee} from './types';
