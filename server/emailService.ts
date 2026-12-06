export type EmailDeliveryStatus =
  | 'delivered'
  | 'not_configured'
  | 'provider_blocked_server'
  | 'provider_error'
  | 'network_error';

export interface EmailDeliveryResult {
  delivered: boolean;
  status: EmailDeliveryStatus;
  message: string;
}

interface Web3FormsPayload {
  subject: string;
  fromName: string;
  fields: Record<string, string>;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim());
}

export async function sendViaWeb3Forms(payload: Web3FormsPayload): Promise<EmailDeliveryResult> {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) {
    return {
      delivered: false,
      status: 'not_configured',
      message:
        'WEB3FORMS_ACCESS_KEY is not configured in server environment variables. Configure it in Secrets / Vercel Env Vars to enable email delivery.',
    };
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'KhushiBirthdayExperience/1.0',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: payload.subject,
        from_name: payload.fromName,
        ...payload.fields,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? ((await response.json()) as { success?: boolean; message?: string })
      : null;

    if (response.ok && data?.success === true) {
      return {
        delivered: true,
        status: 'delivered',
        message: data.message || 'Delivered to Harsh via Web3Forms.',
      };
    }

    if (response.status === 403) {
      return {
        delivered: false,
        status: 'provider_blocked_server',
        message:
          data?.message ||
          'Web3Forms returned 403 Forbidden for server-side submission (Web3Forms Free Plan blocks backend IPs unless upgraded/safelisted).',
      };
    }

    return {
      delivered: false,
      status: 'provider_error',
      message: data?.message || `Web3Forms rejected the submission (HTTP ${response.status}).`,
    };
  } catch (error) {
    return {
      delivered: false,
      status: 'network_error',
      message:
        error instanceof Error
          ? `Could not reach Web3Forms: ${error.message}`
          : 'Network error while reaching Web3Forms.',
    };
  }
}
