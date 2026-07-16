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
		displayName: 'cross-seed',
		name: 'crossSeed',
		icon: { light: 'file:crossSeed.svg', dark: 'file:crossSeed.svg' },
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

				let response: unknown;

				if (operation === 'ping') {
					const options: IHttpRequestOptions = {
						method: 'GET' as IHttpRequestMethods,
						baseURL,
						url: '/api/ping',
					};
					const raw = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'crossSeedApi',
						options,
					);
					response = { ok: true, response: raw };
				} else {
					const searchBy = this.getNodeParameter('searchBy', i) as string;
					const value = this.getNodeParameter('value', i) as string;
					const extra = this.getNodeParameter('options', i, {}) as IDataObject;

					const body: IDataObject = { [searchBy]: value, ...extra };

					const options: IHttpRequestOptions = {
						method: 'POST' as IHttpRequestMethods,
						baseURL,
						url: '/api/webhook',
						body,
						json: true,
					};
					const raw = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'crossSeedApi',
						options,
					);
					response = { ok: true, sent: body, response: raw };
				}

				returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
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
