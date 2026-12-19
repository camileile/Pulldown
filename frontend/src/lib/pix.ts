/**
 * Static Pix "copia e cola" payload (BR Code), as specified by the Banco
 * Central do Brasil: EMV-style TLV fields closed by a CRC16-CCITT checksum.
 * No amount is set, so whoever pays chooses how much to send.
 */

export interface PixPayloadInput {
  /** Pix key: random key (recommended), e-mail, phone (+55...) or CNPJ/CPF. */
  key: string;
  /** Receiver name shown by the payer's bank (max 25 characters). */
  name: string;
  /** Receiver city (max 15 characters). */
  city: string;
}

function asciiUpper(value: string, maxLength: number): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 .\-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, maxLength)
    .trim();
}

function field(id: string, value: string): string {
  if (value.length > 99) {
    throw new Error(`Pix field ${id} is longer than 99 characters.`);
  }
  return `${id}${value.length.toString().padStart(2, "0")}${value}`;
}

/** CRC16-CCITT (polynomial 0x1021, initial value 0xFFFF), as 4 hex digits. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let index = 0; index < payload.length; index += 1) {
    crc ^= payload.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function buildPixPayload({ key, name, city }: PixPayloadInput): string {
  const merchantAccount = field("00", "br.gov.bcb.pix") + field("01", key.trim());
  const body =
    field("00", "01") +
    field("26", merchantAccount) +
    field("52", "0000") +
    field("53", "986") +
    field("58", "BR") +
    field("59", asciiUpper(name, 25) || "PULLDOWN") +
    field("60", asciiUpper(city, 15) || "BRASIL") +
    field("62", field("05", "***")) +
    "6304";
  return body + crc16(body);
}
