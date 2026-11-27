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
                    'servicedoom-dashboard': {
                        table: 'par_dashboard'
                        id: '8e55b08f64f54bd1882efd27fdfbf023'
                    }
                    'servicedoom-dashboard-play-tab': {
                        table: 'par_dashboard_tab'
                        id: '1d7bd0bb26f34f0cab825ceb87e3f450'
                    }
                    'servicedoom-workspace': {
                        table: 'sys_ux_page_registry'
                        id: 'fcdb06fa4b114fc3a05c01c93166a366'
                    }
                    'servicedoom-workspace_sys_ux_app_config_workspace': {
                        table: 'sys_ux_app_config'
                        id: 'aaed58b3b2554540b77f90a750707ac2'
                    }
                    'servicedoom-workspace_sys_ux_app_route_home': {
                        table: 'sys_ux_app_route'
                        id: '518c1e79f94c44cc8a9f63f2c857e680'
                    }
                    'servicedoom-workspace_sys_ux_app_route_list': {
                        table: 'sys_ux_app_route'
                        id: '74d3f57ef037431db57490c53c1f4699'
                    }
                    'servicedoom-workspace_sys_ux_app_route_record': {
                        table: 'sys_ux_app_route'
                        id: '82adc655221a44c4bb0ce48dff7d844b'
                    }
                    'servicedoom-workspace_sys_ux_app_route_simple-list': {
                        table: 'sys_ux_app_route'
                        id: 'fbb11abe4b834a47adb75c3d4b3c71e5'
                    }
                    'servicedoom-workspace_sys_ux_macroponent_record': {
                        table: 'sys_ux_macroponent'
                        id: 'c4c7c70850be4d34afcfda5b31753dff'
                    }
                    'servicedoom-workspace_sys_ux_page_property_chrome_footer': {
                        table: 'sys_ux_page_property'
                        id: '7fd7253d2519414bbb4879fe93387ac2'
                    }
                    'servicedoom-workspace_sys_ux_page_property_chrome_header': {
                        table: 'sys_ux_page_property'
                        id: '6cc3f4235a8c419794b5abc5b4df04be'
                    }
                    'servicedoom-workspace_sys_ux_page_property_chrome_tab': {
                        table: 'sys_ux_page_property'
                        id: '54a912064e644bbb9ee4339e6b17f322'
                    }
                    'servicedoom-workspace_sys_ux_page_property_chrome_toolbar': {
                        table: 'sys_ux_page_property'
                        id: '15feb87483ff43208e805a1fe5672f3d'
                    }
                    'servicedoom-workspace_sys_ux_page_property_listConfigId': {
                        table: 'sys_ux_page_property'
                        id: '25c9b7054d2b43e0bf1ee3c623bbaf5f'
                    }
                    'servicedoom-workspace_sys_ux_page_property_view': {
                        table: 'sys_ux_page_property'
                        id: '857ee501f69f46ddb011a0b02d98aadd'
                    }
                    'servicedoom-workspace_sys_ux_page_property_wbApplicabilityConfigId': {
                        table: 'sys_ux_page_property'
                        id: 'a3dcdd1d360a495897f906ded0a5c36e'
                    }
                    'servicedoom-workspace_sys_ux_registry_m2m_category_unifiedNav': {
                        table: 'sys_ux_registry_m2m_category'
                        id: 'c8627d26e7f74ea68fdf22ede6226674'
                    }
                    'servicedoom-workspace_sys_ux_screen_home': {
                        table: 'sys_ux_screen'
                        id: '97446ef622824328b0832690d669feb3'
                    }
                    'servicedoom-workspace_sys_ux_screen_list': {
                        table: 'sys_ux_screen'
                        id: 'fc1ed7559f5545508caf7577e62122ae'
                    }
                    'servicedoom-workspace_sys_ux_screen_record': {
                        table: 'sys_ux_screen'
                        id: '9088bd9260a0467084c914265c153303'
                    }
                    'servicedoom-workspace_sys_ux_screen_simple-list': {
                        table: 'sys_ux_screen'
                        id: 'c44ee66242d948808400819088d0933b'
                    }
                    'servicedoom-workspace_sys_ux_screen_type_home': {
                        table: 'sys_ux_screen_type'
                        id: '3b506abf9c1d418e9f4d7a79364d81ad'
                    }
                    'servicedoom-workspace_sys_ux_screen_type_list': {
                        table: 'sys_ux_screen_type'
                        id: '64722988bbc640599401478ba1a2de8f'
                    }
                    'servicedoom-workspace_sys_ux_screen_type_record': {
                        table: 'sys_ux_screen_type'
                        id: '09a9b6c8caed40f7a842be3dbe0449c2'
                    }
                    'servicedoom-workspace_sys_ux_screen_type_simple-list': {
                        table: 'sys_ux_screen_type'
                        id: '3d6ff652f1294238b9f165db9d26da44'
                    }
                    'servicedoom-workspace-route-acl': {
                        table: 'sys_security_acl'
                        id: 'f51ee9e3f8e54244833fccafa13a061b'
                    }
                    src_server_script_ts: {
                        table: 'sys_module'
                        id: '89270652d4e74374ab043667480aabc5'
                    }
                }
                composite: [
                    {
                        table: 'par_dashboard_canvas'
                        id: '0cb443b30eb443f6ae24eeac8213c4a8'
                        key: {
                            dashboard: '8e55b08f64f54bd1882efd27fdfbf023'
                            dashboard_tab: '1d7bd0bb26f34f0cab825ceb87e3f450'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '0da9f7f6d280464a8df0edae9ccda3fd'
                        key: {
                            sys_security_acl: 'f51ee9e3f8e54244833fccafa13a061b'
                            sys_user_role: {
                                id: '5540bd3dbd224c89a78a1e025d6328a8'
                                key: {
                                    name: 'x_475313_svcdoom.player'
                                }
                            }
                        }
                    },
                    {
                        table: 'par_dashboard_permission'
                        id: '2a4014d528c04c5abfeef1b1417fa6e9'
                        key: {
                            dashboard: '8e55b08f64f54bd1882efd27fdfbf023'
                            user: 'NULL'
                            group: 'NULL'
                            role: {
                                id: '0916d5bfb671497dacbe6e385fa17859'
                                key: {
                                    name: 'NULL'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '5540bd3dbd224c89a78a1e025d6328a8'
                        key: {
                            name: 'x_475313_svcdoom.player'
                        }
                    },
                    {
                        table: 'sys_user_role_contains'
                        id: '6334ae29dff54f8dba1d0f2aa89651b2'
                        key: {
                            role: {
                                id: '5540bd3dbd224c89a78a1e025d6328a8'
                                key: {
                                    name: 'x_475313_svcdoom.player'
                                }
                            }
                            contains: {
                                id: '5ccaaba61dec4f29bac88d13c3fb8440'
                                key: {
                                    name: 'canvas_user'
                                }
                            }
                        }
                    },
                    {
                        table: 'par_dashboard_visibility'
                        id: 'a351b143dbd94cfaa77aa4369a48b3f9'
                        key: {
                            dashboard: '8e55b08f64f54bd1882efd27fdfbf023'
                            experience: 'fcdb06fa4b114fc3a05c01c93166a366'
                        }
                    },
                ]
            }
        }
    }
}
