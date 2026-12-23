import {configure} from './pinned-gateway.mjs';
try { configure(process.env) }
catch { console.error('内网地址或证书核对失败。请检查系统时间和安装包版本。'); process.exit(10) }
