import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const notesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    addNote: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.CREATE_NOTES,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),

   fetchNotes: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.FETCH_NOTES,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const {
  useAddNoteMutation,
  useFetchNotesMutation,
} = notesApi;
