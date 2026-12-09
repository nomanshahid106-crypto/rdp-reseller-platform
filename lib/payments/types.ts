export interface Gateway{createCheckout(o:any):Promise<any>;verifyPayment(t:string):Promise<any>;handleWebhook(p:any):Promise<any>;fee(amount:number):number;}
export function calcFee(a:number){const p=Number(process.env.GATEWAY_FEE_PERCENT||3)/100; const f=Number(process.env.GATEWAY_FEE_FIXED||0.30); return Math.round((a*p+f)*100)/100;}
