import {X509Certificate} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {isIPv4} from 'node:net';
import {setDefaultCACertificates} from 'node:tls';

export function verifyGateway(address,encoded,pin,now=Date.now()) {
  const url=new URL(address);
  const host=url.hostname;
  const [a,b]=host.split('.').map(Number);
  const local=isIPv4(host) && (a===10 || (a===172 && b>=16 && b<=31) || (a===192 && b===168));
  const cert=new X509Certificate(Buffer.from(encoded,'base64'));
  if (!local || !/^[a-f0-9]{64}$/.test(pin) ||
      !/^https:\/\/[0-9.]+:[1-9][0-9]{0,4}\/mcp\/team$/.test(address) ||
      address!=='https://'+host+':'+(url.port||'443')+'/mcp/team' ||
      cert.fingerprint256.replaceAll(':','').toLowerCase()!==pin ||
      cert.checkIP(host)!==host || !(cert.validFromDate.getTime()<=now && now<=cert.validToDate.getTime())) {
    throw Error('Gateway identity does not match');
  }
  return cert.toString();
}

export function configure(env) {
  const pin=readFileSync(new URL('./gateway.pin',import.meta.url),'ascii').trim();
  const pem=verifyGateway(env.LEANTIME_TEAM_URL,env.LEANTIME_TEAM_DER,pin);
  // Only this Node process uses the pinned trust anchor. Normal chain and IP
  // validation remain active. Never modify an OS or browser certificate store.
  setDefaultCACertificates([pem]);
  delete env.LEANTIME_TEAM_DER;
}
