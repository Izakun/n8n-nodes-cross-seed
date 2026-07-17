import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
} from 'n8n-workflow';

export class CrossSeed implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Cross-Seed',
		name: 'crossSeed',
		icon: { light: 'file:crossSeed.svg', dark: 'file:crossSeed.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Trigger cross-seed searches through its HTTP API',
		defaults: {
			name: 'cross-seed',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'crossSeedApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Ping',
						value: 'ping',
						action: 'Check that the daemon is running',
					},
					{
						name: 'Trigger Search',
						value: 'search',
						action: 'Trigger a search',
					},
				],
				default: 'search',
			},
			{
				displayName: 'Search By',
				name: 'searchBy',
				type: 'options',
				options: [
					{ name: 'Info Hash', value: 'infoHash' },
					{ name: 'Name', value: 'name' },
					{ name: 'Path', value: 'path' },
				],
				default: 'infoHash',
				description: 'Which identifier to search a cross-seed for',
				displayOptions: { show: { operation: ['search'] } },
			},
			{
				displayName: 'Value',
				name: 'value',
				type: 'string',
				default: '',
				required: true,
				description: 'The info hash, torrent name, or data path to search for',
				displayOptions: { show: { operation: ['search'] } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: { show: { operation: ['search'] } },
				options: [
					{
						displayName: 'Include Single Episodes',
						name: 'includeSingleEpisodes',
						type: 'boolean',
						default: false,
						description: 'Whether to include single episode torrents in the search',
					},
					{
						displayName: 'Include Non-Videos',
						name: 'includeNonVideos',
						type: 'boolean',
						default: false,
						description: 'Whether to include non-video torrents in the search',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const credentials = await this.getCredentials('crossSeedApi', i);
				const baseURL = (credentials.baseUrl as string).replace(/\/+$/, '');
				const operation = this.getNodeParameter('operation', i) as string;

				const param = <T>(name: string, fallback?: T) =>
					this.getNodeParameter(name, i, fallback as T) as T;

				const request = (method: IHttpRequestMethods, url: string, body?: IDataObject) => {
					const options: IHttpRequestOptions = { method, baseURL, url, body, json: true };
					return this.helpers.httpRequestWithAuthentication.call(this, 'crossSeedApi', options);
				};

				const handlers: Record<string, () => Promise<IDataObject>> = {
					ping: async () => ({ ok: true, response: await request('GET', '/api/ping') }),
					search: async () => {
						const body: IDataObject = {
							[param<string>('searchBy')]: param<string>('value'),
							...param<IDataObject>('options', {}),
						};
						return { ok: true, sent: body, response: await request('POST', '/api/webhook', body) };
					},
				};

				const handler = handlers[operation];
				if (!handler) {
					throw new NodeApiError(this.getNode(), { message: `Unsupported operation: ${operation}` }, { itemIndex: i });
				}

				returnData.push({ json: await handler(), pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
