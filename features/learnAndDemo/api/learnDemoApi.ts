import { ApiConstant } from "@/services/apiEndPoints";
import { baseApi } from "@/services/baseApi";
import { encrypt } from "@/services/EncryptionHelper";

export interface FileItem {
  id: number;
  description: string;
  fileName: string;
  size: string;
  url: string;
  length?: string | null;
}

export interface TopicItem {
  id: number;
  subTypeName: string;
  description: string;
  fromDate: string;
  toDate: string;
  creationDate?: string;
  files: FileItem[];
}

export interface LearnDemoResponse {
  [key: string]: TopicItem[];
}

export const learnDemoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLearnDemoData: builder.query<LearnDemoResponse, void>({
      query: () => ({
        url: `${ApiConstant.LEARN_DEMO_DATA}`,
        method: "GET",
      }),
    }),
  }),
});

export const saveLearnDemoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    saveLearnDemo: builder.mutation<any, { pdse_code: string; resource_id: number }>({
      query: (payload) => ({
        url: `${ApiConstant.SAVE_LEARN_DEMO}`,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});


export const { useGetLearnDemoDataQuery } = learnDemoApi;
export const { useSaveLearnDemoMutation } = saveLearnDemoApi;