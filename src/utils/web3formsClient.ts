/**
 * Browser-side Web3Forms sender for Free Plan compatibility.
 * Web3Forms Free Plan blocks server-side IPs (403 Forbidden) and requires
 * direct browser submissions using the public VITE_WEB3FORMS_ACCESS_KEY.
 */

export interface ClientEmailResult {
  attempted: boolean;
  delivered: boolean;
  message?: string;
}

export function getClientWeb3FormsKey(): string | undefined {
  const key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
  return typeof key === 'string' && key.trim() ? key.trim() : undefined;
}

export async function sendViaWeb3FormsClient(params: {
  subject: string;
  fromName: string;
  fields: Record<string, string>;
}): Promise<ClientEmailResult> {
  const accessKey = getClientWeb3FormsKey();
  if (!accessKey) {
    return { attempted: false, delivered: false };
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: params.subject,
        from_name: params.fromName,
        ...params.fields,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { success?: boolean; message?: string }
      | null;

    if (response.ok && data?.success === true) {
      return {
        attempted: true,
        delivered: true,
        message: data.message || 'Delivered to Harsh via Web3Forms.',
      };
    }

    return {
      attempted: true,
      delivered: false,
      message: data?.message || `Web3Forms returned HTTP ${response.status}.`,
    };
  } catch (error) {
    return {
      attempted: true,
      delivered: false,
      message:
        error instanceof Error
          ? `Could not reach Web3Forms from browser: ${error.message}`
          : 'Network error while reaching Web3Forms.',
    };
  }
}
