import { compose } from '@luqu/compose';
import { luqu } from 'luqu';

// Topology comes from the file; execution is the real `docker compose`. For typed service names run
// `luqu compose stack compose.yaml` once and write `compose<Infra>(...)` (see the README).
const lq = luqu.use(compose('./compose.yaml'));

export default lq;
