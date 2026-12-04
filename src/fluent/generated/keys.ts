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
                        deleted: true
                    }
                    cs0: {
                        table: 'sys_script_client'
                        id: 'b932121d50474088838af1f650899039'
                        deleted: true
                    }
                    'dry-run-property': {
                        table: 'sys_properties'
                        id: '5cb0fa7c5a6447168ddc5616d99d52c1'
                    }
                    'incident-api': {
                        table: 'sys_ws_definition'
                        id: 'f1129be75530410e83e579680660e8c5'
                    }
                    'incident-api-list': {
                        table: 'sys_ws_operation'
                        id: '0bdbb856a05e4143b9c388d48eb888e1'
                    }
                    'incident-api-list-acl': {
                        table: 'sys_security_acl'
                        id: 'c84641f2765447568329b776520b869d'
                    }
                    'incident-api-terminate': {
                        table: 'sys_ws_operation'
                        id: '4d10c2586324465d8c673bce2df62403'
                    }
                    'incident-api-terminate-acl': {
                        table: 'sys_security_acl'
                        id: '94fd5b48f0724f9da217627e08c4fa46'
                    }
                    'incident-query-property': {
                        table: 'sys_properties'
                        id: '1181a1000977445aab2c0ab851eff6bf'
                    }
                    'incident-read-privilege': {
                        table: 'sys_scope_privilege'
                        id: 'acb1bb06491d4b598e3fabb588063c41'
                    }
                    'incident-write-privilege': {
                        table: 'sys_scope_privilege'
                        id: 'bb644a1bc2904948903bf20f17b63b9e'
                    }
                    'max-incidents-property': {
                        table: 'sys_properties'
                        id: 'd243baef59d64cdca6d34dd974be7192'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'e9777a6d8def4784ac917d30f3e4c35f'
                    }
                    'servicedoom-dashboard': {
                        table: 'par_dashboard'
                        id: '8e55b08f64f54bd1882efd27fdfbf023'
                    }
                    'servicedoom-dashboard-game-widget': {
                        table: 'par_dashboard_widget'
                        id: '1e04598c2b4d40559206367f4aacf4eb'
                    }
                    'servicedoom-dashboard-play-tab': {
                        table: 'par_dashboard_tab'
                        id: '1d7bd0bb26f34f0cab825ceb87e3f450'
                    }
                    'servicedoom-menu': {
                        table: 'sys_app_application'
                        id: 'd38f6a678cd74ea79e4ee9a9a5baacf8'
                    }
                    'servicedoom-menu-play': {
                        table: 'sys_app_module'
                        id: '969633083336498286ef1072bba04645'
                    }
                    'servicedoom-menu-workspace': {
                        table: 'sys_app_module'
                        id: '2aab01fb592541a88ab87a2b6b4bbb6d'
                    }
                    'servicedoom-play-macroponent': {
                        table: 'sys_ux_macroponent'
                        id: 'bc83cb548e404841a681edc06ed5c30b'
                    }
                    'servicedoom-play-route': {
                        table: 'sys_ux_app_route'
                        id: 'ab194e89d89c498ca6ec48a0e48669cb'
                    }
                    'servicedoom-play-screen': {
                        table: 'sys_ux_screen'
                        id: '4839e338fb384135b02bcdc7eae947c8'
                    }
                    'servicedoom-play-screen-type': {
                        table: 'sys_ux_screen_type'
                        id: '40738f5ca58f44d8b4508ccebc26de97'
                    }
                    'servicedoom-theme': {
                        table: 'sys_ux_theme'
                        id: '9bd2851eb8bf4301976960ac3a5d36c1'
                        deleted: true
                    }
                    'servicedoom-theme-colors': {
                        table: 'sys_ux_style'
                        id: '500319dcfa8145678877ab4f490212d0'
                        deleted: true
                    }
                    'servicedoom-theme-colors-m2m': {
                        table: 'm2m_theme_style'
                        id: 'aedfa81ab9994e36979e78b0e0709f07'
                        deleted: true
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
                    'servicedoom-workspace-theme': {
                        table: 'm2m_app_config_theme'
                        id: 'f0f85f11f24f4b81a134c69f161b2202'
                        deleted: true
                    }
                    'src_server_incident-api_ts': {
                        table: 'sys_module'
                        id: 'd870709e85f3434e95b52ae4c4110569'
                    }
                    src_server_script_ts: {
                        table: 'sys_module'
                        id: '89270652d4e74374ab043667480aabc5'
                        deleted: true
                    }
                    'wad-freedoom1-000': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'ccbc7a4f24e047e7ab47f4b0fc8c1f57'
                    }
                    'wad-freedoom1-001': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'a657e1a632a34be5994c25ddd6861d29'
                    }
                    'wad-freedoom1-002': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '82d2340b818d455e9a0c86bbabc37e0c'
                    }
                    'wad-freedoom1-003': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '0da6849205ed458184690e095dba13be'
                    }
                    'wad-freedoom1-004': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'a6c2ee066b444e35b10625dd7171fc23'
                    }
                    'wad-freedoom1-005': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '985ff22d523b498cba35dc3e60910d10'
                    }
                    'wad-freedoom1-006': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'c845097c0aa34f73bf45364479ad0c8d'
                    }
                    'wad-freedoom1-007': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '3b403819a253456080cdf7eed28416ed'
                    }
                    'wad-freedoom1-008': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'c658697ca8e64bbc9a0ceb68e85aa99c'
                    }
                    'wad-freedoom1-009': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '02d8d9b2f77148b48084169be79a623c'
                    }
                    'wad-freedoom1-010': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: 'fd8afb6e8e8341d7ab7f93b5e7444bad'
                    }
                    'wad-freedoom1-011': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '35d3a271d3584d48bceba65fec90d2cf'
                    }
                    'wad-freedoom1-012': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '98e45ee269394a3893958d7298f557c1'
                    }
                    'wad-freedoom1-013': {
                        table: 'x_475313_svcdoom_wad_chunk'
                        id: '722694b5b3534bb28bb1c80cc48c5676'
                    }
                    'x_475313_svcdoom/assets/servicedoom-banner-wide.svg': {
                        table: 'db_image'
                        id: 'dc47c03d45024d25814e1e98669369ed'
                    }
                    'x_475313_svcdoom/assets/servicedoom-icon.svg': {
                        table: 'db_image'
                        id: 'f3381c2e750a44edb792b3e8600965cc'
                    }
                }
                composite: [
                    {
                        table: 'ua_table_licensing_config'
                        id: '03cd6665eadf4f859cca1f08d82d5011'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                        }
                    },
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0e5b30554b154c65b9002071a30cbb1e'
                        key: {
                            application_file: 'e58e5038cf8b4059a89eef85527f4190'
                            source_artifact: 'a800193b973749d3945eb30e13979ca0'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '170d62935a81439798c82757164412a2'
                        key: {
                            name: 'x_475313_svcdoom/main.js.map'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1a73b34670a04120925ade15567a8514'
                        key: {
                            sys_security_acl: 'c84641f2765447568329b776520b869d'
                            sys_user_role: {
                                id: '5540bd3dbd224c89a78a1e025d6328a8'
                                key: {
                                    name: 'x_475313_svcdoom.player'
                                }
                            }
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1bc6ac631d0a4e7a8931fccae5a8c2e3'
                        key: {
                            application_file: '5233fb0d333440819761fc81f310855f'
                            source_artifact: 'a800193b973749d3945eb30e13979ca0'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '24fac882376a46f193e0cb71704eeb48'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'wad'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '29c2f80fa3ae415a9c015ec4c8be556e'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'wad'
                            language: 'en'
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
                        table: 'sys_security_acl_role'
                        id: '49a974237bf747129d8d16245bdd9465'
                        key: {
                            sys_security_acl: '94fd5b48f0724f9da217627e08c4fa46'
                            sys_user_role: {
                                id: 'a84780cfc5dd433d9433da80b457b80b'
                                key: {
                                    name: 'itil'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '4a1b8b0a411640c5a51717d7a8038b8f'
                        key: {
                            logical_table_name: 'x_475313_svcdoom_wad_chunk'
                            col_name_string: 'wad,seq'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4c79a81255b54f6d8e15ff7a9f0c499a'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: '5233fb0d333440819761fc81f310855f'
                        key: {
                            endpoint: 'x_475313_svcdoom_play.do'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6ef0d4c8dba74c18a38d5e4521466ea3'
                        key: {
                            application_file: '170d62935a81439798c82757164412a2'
                            source_artifact: 'a800193b973749d3945eb30e13979ca0'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '849f295a3fd94848af5ad61a4cfbf913'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'data'
                            language: 'en'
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
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'a800193b973749d3945eb30e13979ca0'
                        key: {
                            name: 'x_475313_svcdoom_play.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b56b9d0ca16f43dcb09841407806a11d'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'data'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'c67984bb98ae4dfeb6d23f96fc831fc8'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'dd477a9bd1e248ea933b4711ebd0c32e'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'seq'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e2a964a4d6a9495a814056a623895143'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e58e5038cf8b4059a89eef85527f4190'
                        key: {
                            name: 'x_475313_svcdoom/main'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f2491dfb55ca4bdf8c031129047415c1'
                        key: {
                            name: 'x_475313_svcdoom_wad_chunk'
                            element: 'seq'
                            language: 'en'
                        }
                    },
                ]
            }
        }
    }
}
