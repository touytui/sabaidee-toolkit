const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function base58Length(s){if(typeof s!=='string'||s.length<1||s.length>88)return -1;let n=0n;for(const c of s){const v=alphabet.indexOf(c);if(v<0)return -1;n=n*58n+BigInt(v);}return (n===0n?0:Math.ceil(n.toString(16).length/2))+s.match(/^1*/)[0].length;}
export const publicKey=s=>base58Length(s)===32;
export const signature=s=>base58Length(s)===64;
export function amount(s){if(typeof s!=='string'||!/^\d{1,20}$/.test(s))throw Error('Invalid atomic amount');const n=BigInt(s);if(n>18446744073709551615n)throw Error('Amount exceeds u64');return n;}
