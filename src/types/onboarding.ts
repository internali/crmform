export interface ClientBasicDetails {
  institution_name: string;
  country: string;
  state: string;
  city: string;
  address: string;
  website: string;
}

export interface ClientBasicDetailsResponse extends ClientBasicDetails {
  id: number;
}

export interface ClientPOC {
  name: string;
  email: string;
  mobile: string;
  is_primary: boolean;
}

export interface ClientPOCResponse extends ClientPOC {
  id: number;
}

export interface TentativeCounts {
  lead_intake: number;
  application_count: number;
  raw_data_count: number;
  crm_count: number;
  widget_count: number;
}

export interface TentativeCountsResponse extends TentativeCounts {
  id: number;
  client_id: number;
  created_at: string;
  updated_at: string;
}

export interface IntegrationConfig {
  integration_id: number;
  is_enabled: boolean;
  config: Record<string, unknown>;
}

export interface IntegrationConfigResponse extends IntegrationConfig {
  name: string;
}

export interface ModuleItem {
  module_id: number;
  module_name: string;
  is_enabled: boolean;
}

export interface ClientModulesUpsert {
  selected_module_ids: number[];
  comment?: string | null;
}

export interface SubStage {
  name: string;
  position: number;
  is_enabled: boolean;
}

export interface SubStageResponse extends SubStage {
  id: number;
}

export interface StageCreate {
  name: string;
  position: number;
  comment?: string | null;
  is_enabled: boolean;
  sub_stages: SubStage[];
}

export interface StageResponse {
  id: number;
  name: string;
  position: number;
  comment?: string | null;
  is_enabled: boolean;
  sub_stages: SubStageResponse[];
}

export interface TagCreate {
  name: string;
  is_enabled: boolean;
}

export interface TagResponse extends TagCreate {
  id: number;
}

export interface PipelineConfigCreate {
  stages: StageCreate[];
  tags: TagCreate[];
}

export interface PipelineConfigResponse {
  stages: StageResponse[];
  tags: TagResponse[];
}

export interface FieldConfigResponse {
  field_id: number;
  field_key: string;
  label: string;
  field_type: string;
  sort_order: number;
  is_enabled: boolean;
}

export interface SectionConfigResponse {
  section_id: number;
  code: string;
  name: string;
  is_repeatable: boolean;
  sort_order: number;
  is_enabled: boolean;
  comment_text: string | null;
  fields: FieldConfigResponse[];
}

export interface FormConfigResponse {
  client_id: number;
  sections: SectionConfigResponse[];
}

export interface FieldConfigCreate {
  field_id: number;
  is_enabled: boolean;
}

export interface SectionConfigCreate {
  section_id: number;
  is_enabled: boolean;
  comment_text: string | null;
  fields: FieldConfigCreate[];
}

export interface DomainConfig {
  main_domain: string;
  subdomain: string;
}

export interface DocumentResponse {
  code: string;
  name: string;
  is_mandatory: boolean;
  file_url?: string | null;
  uploaded_at?: string | null;
}

export interface CRMInfoUpdate {
  using_crm: boolean;
  crm_name?: string | null;
  want_data_migration?: boolean | null;
  previous_crm_name?: string | null;
}

export interface CRMInfoResponse {
  using_crm: boolean;
  crm_name: string | null;
  want_data_migration: boolean;
  previous_crm_name: string | null;
}

export interface CRMDocumentItem {
  document_type_id: number;
  name: string;
  file_path: string | null;
}

export interface CRMDocumentListResponse {
  documents: CRMDocumentItem[];
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
