import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: 'b70272c3765e44fdb20a8cfd417e6ef1'
                    }
                    br0: {
                        table: 'sys_script'
                        id: '75232a9107b145139fb95e51d85a5298'
                    }
                    cs0: {
                        table: 'sys_script_client'
                        id: 'b932121d50474088838af1f650899039'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'e9777a6d8def4784ac917d30f3e4c35f'
                    }
                    src_server_script_ts: {
                        table: 'sys_module'
                        id: '89270652d4e74374ab043667480aabc5'
                    }
                }
            }
        }
    }
}
