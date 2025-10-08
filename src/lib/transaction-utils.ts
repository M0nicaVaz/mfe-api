import type {
  TransactionDirection,
  TransactionType,
} from 'shared';

const typeToDirectionMap: Record<TransactionType, TransactionDirection> = {
  depósito: 'income',
  saque: 'outcome',
  investimento: 'income',
  pagamento: 'outcome',
  transferência: 'outcome',
  outro: 'outcome',
};

export function inferDirectionFromType(
  type: TransactionType,
): TransactionDirection {
  return typeToDirectionMap[type];
}
