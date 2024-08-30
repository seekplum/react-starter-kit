declare global {
    namespace API {
        namespace Staff {
            namespace User {
                export type CreateUserParams = {
                    name: string;
                    mobile: string;
                };

                export type GenSignParams = {
                    method: string;
                    param_json?: string;
                    access_token: string;
                };
            }
        }
    }
}
