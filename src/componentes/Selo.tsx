import type { StatusObra } from '../dados/tipos';
import { NOME_STATUS } from '../regras/status';

export function Selo({ status }: { status: StatusObra }) {
  return <span className={`selo st-${status}`}>{NOME_STATUS[status]}</span>;
}
