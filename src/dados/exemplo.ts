// Dados de exemplo realistas, em cidades do Rio Grande do Sul.
// As datas são relativas ao dia em que os dados são criados, para a Agenda ter conteúdo.
import type { Cliente, Foto, Montador, Obra, Pendencia, TipoVisita, Visita } from './tipos';
import { fotoExemplo } from './fotosExemplo';
import { paraISO, somarDias } from '../regras/datas';

export interface DadosExemplo {
  clientes: Cliente[];
  montadores: Montador[];
  obras: Obra[];
  visitas: Visita[];
  pendencias: Pendencia[];
  fotos: Foto[];
}

export function criarDadosExemplo(referencia = paraISO(new Date())): DadosExemplo {
  const d = (dias: number) => somarDias(referencia, dias);
  const carimbo = (dias: number, hora = '10:00') => new Date(`${d(dias)}T${hora}:00`).toISOString();

  const montadores: Montador[] = [
    { id: 'm1', nome: 'Anderson Silveira', cpf: '418.302.950-11', telefone: '(51) 99812-4471', email: 'anderson.silveira@exemplo.com', endereco: 'Rua Dona Laura, 320, Rio Branco, Porto Alegre, 90430-090' },
    { id: 'm2', nome: 'Rafael Kunz', cpf: '027.654.380-42', telefone: '(51) 98407-2219', email: 'rafael.kunz@exemplo.com', endereco: 'Rua Ipiranga, 155, Centro, Canoas, 92010-250' },
    { id: 'm3', nome: 'Diego Schmitt', cpf: '533.120.870-07', telefone: '(51) 99654-8830', email: 'diego.schmitt@exemplo.com', endereco: 'Rua Bento Gonçalves, 2410, Centro, Novo Hamburgo, 93410-003' },
    { id: 'm4', nome: 'Jéssica Ramos', cpf: '861.447.200-63', telefone: '(54) 99171-3025', email: 'jessica.ramos@exemplo.com', endereco: 'Rua Sinimbu, 1870, Centro, Caxias do Sul, 95020-002' },
  ];

  const clientes: Cliente[] = [
    { id: 'c1', nome: 'Fernanda Weber', cpf: '312.845.670-90', telefone: '(51) 99723-1180', email: 'fernanda.weber@exemplo.com', cep: '90570-080', rua_numero: 'Rua Padre Chagas, 215', complemento: 'Ap. 802', bairro: 'Moinhos de Vento', cidade: 'Porto Alegre' },
    { id: 'c2', nome: 'Carlos Eduardo Hoffmann', cpf: '904.211.380-55', telefone: '(51) 98455-6702', email: 'carlos.hoffmann@exemplo.com', cep: '92310-000', rua_numero: 'Av. Guilherme Schell, 4100', complemento: 'Casa', bairro: 'Centro', cidade: 'Canoas' },
    { id: 'c3', nome: 'Juliana Becker', cpf: '145.778.020-31', telefone: '(51) 99310-4528', email: 'juliana.becker@exemplo.com', cep: '93510-150', rua_numero: 'Rua General Osório, 980', complemento: '', bairro: 'Hamburgo Velho', cidade: 'Novo Hamburgo' },
    { id: 'c4', nome: 'Ricardo Zanella', cpf: '670.932.110-04', telefone: '(54) 99128-7743', email: 'ricardo.zanella@exemplo.com', cep: '95020-472', rua_numero: 'Rua Os Dezoito do Forte, 1550', complemento: 'Ap. 301', bairro: 'Exposição', cidade: 'Caxias do Sul' },
    { id: 'c5', nome: 'Patrícia Moura', cpf: '238.506.490-87', telefone: '(51) 98172-9036', email: 'patricia.moura@exemplo.com', cep: '93010-001', rua_numero: 'Rua Independência, 620', complemento: 'Ap. 1204', bairro: 'Centro', cidade: 'São Leopoldo' },
    { id: 'c6', nome: 'Gustavo Lenz', cpf: '559.013.760-28', telefone: '(51) 99540-3317', email: 'gustavo.lenz@exemplo.com', cep: '94010-000', rua_numero: 'Av. José Loureiro da Silva, 1200', complemento: '', bairro: 'Centro', cidade: 'Gravataí' },
    { id: 'c7', nome: 'Aline Schneider', cpf: '783.660.250-12', telefone: '(51) 98861-0245', email: 'aline.schneider@exemplo.com', cep: '93260-000', rua_numero: 'Rua Tamandaré, 300', complemento: 'Casa 2', bairro: 'Centro', cidade: 'Esteio' },
    { id: 'c9', nome: 'Luciana Prates', cpf: '402.118.930-76', telefone: '(51) 99631-2084', email: 'luciana.prates@exemplo.com', cep: '90620-000', rua_numero: 'Av. Ipiranga, 6681', complemento: 'Ap. 1601', bairro: 'Partenon', cidade: 'Porto Alegre' },
    { id: 'c10', nome: 'Rodrigo Fontana', cpf: '317.540.280-19', telefone: '(51) 98244-7310', email: 'rodrigo.fontana@exemplo.com', cep: '92020-000', rua_numero: 'Rua XV de Janeiro, 410', complemento: '', bairro: 'Centro', cidade: 'Canoas' },
    { id: 'c11', nome: 'Camila Rech', cpf: '650.207.430-58', telefone: '(51) 99418-6625', email: 'camila.rech@exemplo.com', cep: '93025-000', rua_numero: 'Rua São Joaquim, 1020', complemento: 'Casa', bairro: 'Centro', cidade: 'São Leopoldo' },
    { id: 'c12', nome: 'Bruno Mattiello', cpf: '829.664.100-35', telefone: '(54) 99230-5517', email: 'bruno.mattiello@exemplo.com', cep: '95010-000', rua_numero: 'Rua Pinheiro Machado, 2200', complemento: 'Ap. 704', bairro: 'Centro', cidade: 'Caxias do Sul' },
    { id: 'c13', nome: 'Tatiane Klein', cpf: '193.827.560-41', telefone: '(51) 98577-0193', email: 'tatiane.klein@exemplo.com', cep: '91330-000', rua_numero: 'Rua Carlos Trein Filho, 85', complemento: 'Ap. 202', bairro: 'Auxiliadora', cidade: 'Porto Alegre' },
    { id: 'c8', nome: 'Marcelo Pereira', cpf: '096.384.570-63', telefone: '(51) 99207-5589', email: 'marcelo.pereira@exemplo.com', cep: '90410-006', rua_numero: 'Av. Protásio Alves, 2900', complemento: 'Ap. 503', bairro: 'Petrópolis', cidade: 'Porto Alegre' },
  ];

  clientes.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  const end = (c: Cliente) => ({ cep: c.cep, rua_numero: c.rua_numero, complemento: c.complemento, bairro: c.bairro, cidade: c.cidade });
  const obra = (id: string, cli: number, montador: string, comodos: number, contrato: number, montagem: number | null, observacao = '', endereco?: Partial<Obra>): Obra => ({
    id, cliente_id: `c${cli}`, ...end(clientes[cli - 1]), ...endereco,
    comodos, data_contrato: d(contrato), data_montagem: montagem === null ? null : d(montagem),
    montador_id: montador, observacao, criada_em: carimbo(contrato, '09:00'),
  });

  const obras: Obra[] = [
    obra('o1', 1, 'm1', 3, -15, 20, 'Portaria pede aviso com 1 dia de antecedência.'),
    obra('o2', 2, 'm2', 4, -10, 30, 'Cliente prefere visitas à tarde.'),
    obra('o3', 3, 'm3', 2, -25, 12),
    obra('o4', 4, 'm4', 5, -40, 0, 'Elevador de serviço só até 17h.'),
    obra('o5', 5, 'm1', 3, -30, 18, 'Aguardando eletricista do cliente.'),
    obra('o6', 6, 'm2', 6, -50, -2),
    obra('o7', 7, 'm3', 4, -60, -8),
    obra('o8', 8, 'm4', 3, -70, -15, 'Porta do aéreo da cozinha chegou riscada.'),
    obra('o9', 1, 'm1', 2, -95, -35, 'Casa de praia.', { cep: '95588-000', rua_numero: 'Rua das Gaivotas, 88', complemento: '', bairro: 'Atlântida', cidade: 'Xangri-lá' }),
    obra('o11', 9, 'm1', 2, -8, 28),
    obra('o12', 10, 'm2', 3, -12, 22, 'Interfone com defeito, ligar ao chegar.'),
    obra('o13', 11, 'm3', 4, -14, 16),
    obra('o14', 12, 'm4', 3, -6, 35),
    obra('o15', 13, 'm1', 2, -9, 26),
    obra('o10', 3, 'm3', 1, -5, 25, 'Escritório da cliente, sala comercial.', { cep: '93310-000', rua_numero: 'Av. Pedro Adams Filho, 5600', complemento: 'Sala 1102', bairro: 'Centro', cidade: 'Novo Hamburgo' }),
  ];

  let nv = 0;
  const visita = (obra_id: string, tipo: TipoVisita, dia: number, hora: string, montador_id: string, feita: boolean, observacao = ''): Visita => ({
    id: `v${++nv}`, obra_id, tipo, data: d(dia), hora, montador_id, observacao, feita,
    feita_em: feita ? carimbo(dia, hora) : null,
  });

  const visitas: Visita[] = [
    visita('o1', 'vistoria_pre', 1, '09:00', 'm1', false, 'Levar a planta impressa.'),
    visita('o2', 'vistoria_pre', 8, '14:00', 'm2', false),
    visita('o3', 'vistoria_pre', -6, '10:00', 'm3', true),
    visita('o3', 'entrega_ambientes', 2, '10:00', 'm3', false),
    visita('o4', 'vistoria_pre', -12, '08:30', 'm4', true),
    visita('o4', 'entrega_ambientes', -3, '09:00', 'm4', true),
    visita('o4', 'montagem', 0, '08:00', 'm4', false, 'Montagem em 3 dias.'),
    visita('o5', 'vistoria_pre', -4, '13:30', 'm1', true),
    visita('o5', 'vistoria_pre', 5, '13:30', 'm1', false, 'Revisar pontos elétricos.'),
    visita('o6', 'vistoria_pre', -20, '09:00', 'm2', true),
    visita('o6', 'entrega_ambientes', -10, '14:00', 'm2', true),
    visita('o6', 'montagem', -2, '08:00', 'm2', true),
    visita('o6', 'vistoria_pos', 3, '09:00', 'm2', false),
    visita('o7', 'vistoria_pre', -30, '10:00', 'm3', true),
    visita('o7', 'entrega_ambientes', -18, '10:00', 'm3', true),
    visita('o7', 'montagem', -8, '08:00', 'm3', true),
    visita('o7', 'vistoria_pos', -1, '15:00', 'm3', true),
    visita('o7', 'entrega_tecnica', 9, '15:00', 'm3', false),
    visita('o8', 'vistoria_pre', -35, '09:30', 'm4', true),
    visita('o8', 'entrega_ambientes', -25, '09:30', 'm4', true),
    visita('o8', 'montagem', -15, '08:00', 'm4', true),
    visita('o8', 'vistoria_pos', -5, '11:00', 'm4', true),
    visita('o8', 'montagem', 1, '14:00', 'm4', false, 'Troca da porta do aéreo.'),
    visita('o9', 'vistoria_pre', -80, '09:00', 'm1', true),
    visita('o9', 'entrega_ambientes', -50, '09:00', 'm1', true),
    visita('o9', 'montagem', -35, '08:00', 'm1', true),
    visita('o9', 'vistoria_pos', -20, '10:00', 'm1', true),
    visita('o9', 'entrega_tecnica', -7, '10:00', 'm1', true),
    visita('o10', 'vistoria_pre', 0, '16:00', 'm3', false),
    visita('o6', 'entrega_tecnica', 10, '10:30', 'm2', false),
    // Várias visitas do mesmo montador no mesmo dia, em horários diferentes.
    visita('o11', 'vistoria_pre', 0, '08:30', 'm1', false),
    visita('o15', 'vistoria_pre', 0, '14:00', 'm1', false),
    visita('o11', 'entrega_ambientes', 2, '09:00', 'm1', false),
    visita('o15', 'entrega_ambientes', 2, '13:30', 'm1', false),
    visita('o12', 'vistoria_pre', -2, '15:00', 'm2', true),
    visita('o12', 'entrega_ambientes', 1, '08:30', 'm2', false),
    visita('o13', 'vistoria_pre', -1, '09:30', 'm3', true),
    visita('o13', 'entrega_ambientes', 0, '10:00', 'm3', false),
    visita('o14', 'vistoria_pre', 1, '10:00', 'm4', false),
    visita('o14', 'vistoria_pre', -3, '14:30', 'm4', true, 'Primeira medição.'),
  ];

  let np = 0;
  const pend = (obra_id: string, visita_id: string | null, fase: 'cliente' | 'montagem', tipo: string, descricao: string, aberta: number, resolvida: number | null): Pendencia => ({
    id: `p${++np}`, obra_id, visita_id, fase, tipo, descricao,
    aberta_em: carimbo(aberta), resolvida_em: resolvida === null ? null : carimbo(resolvida, '16:00'),
  });

  const pendencias: Pendencia[] = [
    pend('o4', 'v5', 'cliente', 'Pintura', 'Parede da sala sem a segunda demão.', -12, -4),
    pend('o5', 'v8', 'cliente', 'Ponto elétrico', 'Tomadas da bancada fora da altura do projeto.', -4, null),
    pend('o5', 'v8', 'cliente', 'Gesso ou forro', 'Sanca da sala ainda sem acabamento.', -4, null),
    pend('o7', 'v17', 'montagem', 'Ajuste de porta ou gaveta', 'Gaveta do banheiro raspando.', -1, -1),
    pend('o8', 'v22', 'montagem', 'Peça avariada', 'Porta do aéreo da cozinha riscada.', -5, null),
    pend('o8', 'v22', 'montagem', 'Ajuste de porta ou gaveta', 'Porta do roupeiro desalinhada.', -5, null),
    pend('o9', 'v27', 'montagem', 'Acabamento', 'Fita de borda solta no balcão.', -20, -12),
    pend('o6', 'v10', 'cliente', 'Ponto hidráulico', 'Saída de água da pia deslocada.', -20, -12),
  ];

  let nf = 0;
  const foto = (obra_id: string, comodo: string, montador_id: string, dia: number): Foto => {
    const url = fotoExemplo(comodo, nf);
    return { id: `f${++nf}`, obra_id, comodo, montador_id, url, miniatura_url: url, criada_em: carimbo(dia, `1${nf % 8}:${nf % 2 ? '15' : '40'}`) };
  };

  const fotos: Foto[] = [
    foto('o3', 'Cozinha', 'm3', -6), foto('o3', 'Cozinha', 'm3', -6),
    foto('o4', 'Cozinha', 'm4', -3), foto('o4', 'Sala', 'm4', -3),
    foto('o5', 'Cozinha', 'm1', -4),
    foto('o6', 'Cozinha', 'm2', -2), foto('o6', 'Cozinha', 'm2', -2), foto('o6', 'Cozinha', 'm2', -2),
    foto('o6', 'Quarto', 'm2', -2), foto('o6', 'Quarto', 'm2', -2), foto('o6', 'Banheiro', 'm2', -2),
    foto('o7', 'Sala', 'm3', -8), foto('o7', 'Sala', 'm3', -8), foto('o7', 'Quarto', 'm3', -1), foto('o7', 'Quarto', 'm3', -1),
    foto('o8', 'Cozinha', 'm4', -5), foto('o8', 'Cozinha', 'm4', -5), foto('o8', 'Lavanderia', 'm4', -15),
    foto('o9', 'Cozinha', 'm1', -35), foto('o9', 'Cozinha', 'm1', -35), foto('o9', 'Área gourmet', 'm1', -35),
    foto('o9', 'Área gourmet', 'm1', -7), foto('o9', 'Sala', 'm1', -7), foto('o9', 'Quarto', 'm1', -7),
  ];

  return { clientes, montadores, obras, visitas, pendencias, fotos };
}
