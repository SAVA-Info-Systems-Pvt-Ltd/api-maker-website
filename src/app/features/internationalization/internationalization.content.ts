import { INTERNATIONALIZATION } from '../feature-diagram/scenes/internationalization.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_TRANSLATED_ERROR_MESSAGES } from '../../videos/data/videos/translated-error-messages';

export const INTERNATIONALIZATION_PAGE: FeatureInfo = {
    slug: 'internationalization',
    name: 'Internationalization',
    tagline: 'Every error message in the language of the caller.',
    summary: 'Create a language pack in API Maker and translate the messages you want: validation messages, system errors and '
        + 'the errors of your own custom APIs. A client sends x-am-internationalization with the name of the '
        + 'pack and gets its errors in that language.',
    metaTitle: 'Internationalization of API Error Messages – API Maker',
    metaDescription: 'Return API Maker error messages in any language with language packs: validation messages, system errors and '
        + 'your custom API errors, picked with one header.',
    facts: [
        { icon: 'fa-heading', label: 'Header', value: 'x-am-internationalization' },
        { icon: 'fa-language', label: 'Value', value: 'Name or id of a language pack' },
        { icon: 'fa-life-ring', label: 'Missing text', value: 'Falls back to the default English' },
        { icon: 'fa-bolt', label: 'Changes', value: 'Used on the next request' },
    ],
    scene: INTERNATIONALIZATION,
    points: [
        {
            icon: 'fa-list',
            title: 'Every kind of message',
            text: 'Message templates of API Maker, constant errors, and the errors your custom APIs list in their errorList.',
        },
        {
            icon: 'fa-wand-magic-sparkles',
            title: 'Starts filled in',
            text: 'A new pack comes with every message in English. Translate the ones you need; the others keep working.',
        },
        {
            icon: 'fa-globe',
            title: 'Any language, any script',
            text: 'Packs are plain text mappings, so Hindi, Japanese, Arabic or Chinese work like English.',
        },
    ],
    snippets: [
        {
            title: 'A Spanish pack, with only what you changed',
            file: 'es.ts',
            code: [
                'let mappings = {',
                '    COMMON: { cust_nm: \'nombre del cliente\' },',
                '    AM_00001: { template: `Proporcione un campo \'{field}\' válido de tipo \'{type}\'.` },',
                '    CUSTOM_API_ERRORS: {',
                '        \'No paid orders for this customer.\': \'No hay pedidos pagados para este cliente.\',',
                '    },',
                '};',
                'module.exports = mappings;',
            ].join('\n'),
            note: 'AM_00001 is the "required" message of the schema APIs. A new pack lists every key with its English text.',
        },
        {
            title: 'The client asks for Spanish',
            file: 'request',
            code: [
                'POST /api/schema/admin/crm/main/customers/save-single-or-multiple',
                'x-am-authorization: <API user token>',
                'x-am-internationalization: es',
                '',
                '{ "email": "ana@example.com" }',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'One backend, users in many countries',
        text: 'A mobile app sends the language of the phone in x-am-internationalization. Validation errors and the messages of '
            + 'your own APIs come back in that language, and the app shows them as they are.',
    },
    videos: [V_TRANSLATED_ERROR_MESSAGES],
    limits: [
        'Packs translate messages, not your data: the values stored in your tables are returned as they are.',
    ],
    supabase: {
        text: 'The Supabase APIs of a moved project keep the error codes supabase-js knows. Language packs are for the messages of '
            + 'API Maker\'s own APIs.',
        path: '/supabase-alternative/compatibility',
        label: 'What stays the same after the move',
    },
    faqs: [
        {
            q: 'What if the header is missing?',
            a: 'The default English messages are used.',
        },
        {
            q: 'How do my own errors get translated?',
            a: 'List them in the errorList of your custom API, throw them from your code, and give them a translation in the pack.',
        },
    ],
    docs: [
        { label: 'Internationalization', url: 'https://docs.apimaker.dev/v4/docs/i18/i18.html' },
    ],
    related: ['schema-validation', 'custom-api', 'auto-generated-apis-from-database'],
};
