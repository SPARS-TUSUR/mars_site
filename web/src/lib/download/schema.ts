import { z } from 'zod'

const cleanText = (max: number) => z.string().trim().max(max)

export const downloadQuestionnaireSchema = z.object({
  lastName: cleanText(100).min(1, 'Укажите фамилию'),
  firstName: cleanText(100).min(1, 'Укажите имя'),
  middleName: cleanText(100).optional().default(''),
  organizationType: z.enum(['company', 'education', 'individual']),
  organizationName: cleanText(180).optional().default(''),
  position: cleanText(140).optional().default(''),
  email: z.string().trim().email('Проверьте адрес электронной почты').max(200).transform((value) => value.toLowerCase()),
  phone: cleanText(40).optional().default(''),
  comment: cleanText(1200).optional().default(''),
  consent: z.literal(true, { error: 'Нужно согласие на обработку данных' }),
  website: z.string().max(0).optional().default(''),
}).superRefine((data, context) => {
  if (data.organizationType !== 'individual' && !data.organizationName) {
    context.addIssue({ code: 'custom', path: ['organizationName'], message: 'Укажите название организации' })
  }
})

export type DownloadQuestionnaire = z.infer<typeof downloadQuestionnaireSchema>
