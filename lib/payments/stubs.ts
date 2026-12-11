function notConfigured(n:string){return class{ name=n; fee(a:number){return 0} async createCheckout(){throw new Error(n+" not configured")} async verifyPayment(){throw new Error(n+" not configured")} async handleWebhook(){throw new Error(n+" not configured")} }}
export const StripeGateway=notConfigured("stripe"); export const OpayoGateway=notConfigured("opayo");
