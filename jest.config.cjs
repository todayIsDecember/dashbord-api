module.exports = {
	preset: 'ts-jest/presets/default-esm',
	testEnvironment: 'node',

	extensionsToTreatAsEsm: ['.ts'],

	transform: {
		'^.+\\.tsx?$': [
			'ts-jest',
			{
				useESM: true,
				tsconfig: 'tsconfig.json',
			},
		],
	},

	testMatch: ['**/src/**/*.spec.ts'],
	testPathIgnorePatterns: ['/node_modules/', '/dist/'],
	moduleNameMapper: {
		'^(\\.{1,2}/.*)\\.js$': '$1',
	},

	verbose: true,
};
