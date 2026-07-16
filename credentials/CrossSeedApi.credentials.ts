import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class CrossSeedApi implements ICredentialType {
	name = 'crossSeedApi';

	displayName = 'Cross-Seed API';

	icon = 'file:crossSeedApi.svg' as const;

	documentationUrl = 'https://www.cross-seed.org/docs/reference/api';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://cross-seed:2468',
			required: true,
			description:
				'Base URL of the cross-seed daemon HTTP API (e.g. http://cross-seed:2468). No trailing slash.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'The cross-seed API key (get it with `cross-seed api-key`)',
		},
	];

	// cross-seed accepts the key as the "apikey" query parameter.
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			qs: {
				apikey: '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/api/ping',
		},
	};
}
