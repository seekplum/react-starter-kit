import { VERIFY_CODE_TYPE } from '~/common/constants';

declare global {
    namespace API {
        //
        type DataStruct<T> = {
            data: T;
            errCode?: number;
            errorMessage?: string;
            success: 0 | 1;
        };

        export type ApiResponse<T> = Promise<DataStruct<T>>;

        namespace User {
            type UserInfo = {
                _id: string;
                name: string;
                mobile: string;
                is_staff?: boolean;
                create_time: number;
            };

            type LoginParams = {
                mobile: string;
                verify_type: VERIFY_CODE_TYPE;
            };

            type LoginVerifyParams = {
                mobile: string;
                code: string;
                verify_type: VERIFY_CODE_TYPE;
            };

            type LoginByCodeParms = {
                code: string;
            };
        }
    }
}
