import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormText, ProFormSelect } from '@ant-design/pro-form';
import { Modal, Form, Tree } from 'antd';
import { getRoles, permissions } from '@/services/lotus/role';

interface IPermission {
  title: string;
  key: string;
  children?: IPermission[];
}

export type FormValueType = {} & Partial<API.RoleListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType) => Promise<void>;
  modalVisible: boolean;
  values: Partial<API.RoleListItem>;
  type: string;
};

const CreateUpdateForm: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  type
}) => {
  const intl = useIntl();
  const [checkedList, setCheckedList] = useState<React.Key[]>();
  const [perms, setPerms] = useState<React.Key[]>([]);
  const [permsTree, setPermsTree] = useState<IPermission[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [ignoreChecked, setIgnoreChecked] = useState<React.Key[]>([]);

  const okText = values.id
    ? {
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    }
    : {
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    };

  const titleText = values.id
    ? intl.formatMessage(
      {
        id: 'pages.searchTable.createForm.updateRole',
        defaultMessage: 'Cập nhật phân quyền',
      },
      {
        name: values.name,
      },
    )
    : intl.formatMessage({
      id: 'pages.searchTable.createForm.newRole',
      defaultMessage: 'Tạo phân quyền',
    });
  const [form] = Form.useForm();

  const createRoleData = (data: string[][]) => {
    const re: IPermission[] = [
      {
        title: intl.formatMessage({
          id: 'role.permissions.ALL',
          defaultMessage: 'All',
        }),
        key: 'ALL',
        children: [],
      },
    ];

    const ignore = ['ALL'];
    const keys = Object.keys(data);
    const exKeys: React.Key[] = [];
    const newPerms: React.Key[] = [];
    for (const kPer of keys) {
      exKeys.push(kPer);
      ignore.push(kPer);
      const children: IPermission = {
        title: intl.formatMessage({
          id: `role.permissions.${kPer}`,
          defaultMessage: kPer,
        }),
        key: kPer,
        children: [],
      };

      if (data[kPer] && Array.isArray(data[kPer]) && data[kPer].length && children.children) {
        for (const p of data[kPer]) {
          children.children.push({
            title: intl.formatMessage({ id: `role.permissions.${p}`, defaultMessage: p }),
            key: p,
          });
          newPerms.push(p);
        }
      }
      if (re && re[0] && re[0].children) {
        re[0].children.push(children);
      }
    }

    setIgnoreChecked(ignore);
    setPermsTree(re);
    setExpandedKeys(exKeys);
    setPerms(newPerms);
  };

  const fetchPerms = async () => {
    try {
      const res = await permissions();
      createRoleData(res);
    } catch (e) { }
  };

  useEffect(() => {
    form.setFieldsValue({
      name: values?.name || '',
      slug: values?.slug || '',
      roleId: values?.roleId || ''
    });
  }, [form, values]);

  useEffect(() => {
    fetchPerms();
  }, []);

  useEffect(() => {
    if (perms.length > 0) {
      if (values.permissions?.includes('all')) {
        setCheckedList([...perms, 'ALL']);
      } else {
        const vPermissions = values.permissions || undefined;
        setCheckedList(vPermissions);
      }
    }
  }, [perms, values]);

  const onCheckPers = (
    checkedKeys:
      | {
        checked: React.Key[];
        halfChecked: React.Key[];
      }
      | React.Key[],
  ) => {
    setCheckedList(checkedKeys as React.Key[]);
  };

  const getRoleForSelect = async (): Promise<{ value: number; label: string }[]> => {
    const options = [];
    try {
      const res = await getRoles();
      if (res && res.length > 0) {
        for (const r of res) {
          options.push({ value: r?.id || 0, label: r?.name || '' });
        }
      }
      return options;
    } catch (e) {
      return [];
    }
  };

  const availablePermsTree = type === 'create' || (type === 'update' && checkedList);

  return (
    <Modal
      title={titleText}
      width="800px"
      visible={modalVisible}
      onCancel={() => {
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => { form.submit() }}
    >
      <Form
        form={form}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        initialValues={{ name: values.name || '', slug: values.slug || '' }}
        // layout="vertical"
        name="roleForm"
        onFinish={async (v: Record<string, any>) => {
          if (checkedList) {
            if (checkedList.includes('ALL')) {
              v.permissions = ['all'];
            } else {
              const newPermissions = [];
              for (const p of checkedList) {
                if (!ignoreChecked.includes(p)) {
                  newPermissions.push(p);
                }
              }
              v.permissions = newPermissions;
            }
          }
          onSubmit(v);
        }}
      >
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.role.nameLabel',
            defaultMessage: 'Tên ',
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.searchTable.roleName"
                  defaultMessage="Role name is required"
                />
              ),
            },
          ]}
          disabled={values && !!values.id && !values.isCanEdit}
          name="name"
        />
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.role.codeLabel',
            defaultMessage: 'Code ',
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.searchTable.codeName"
                  defaultMessage="Role name is required"
                />
              ),
            },
          ]}
          disabled={values && !!values.id && !values.isCanEdit}
          name="slug"
        />

        {values.slug !== 'admin' && (
          <ProFormSelect
            name="roleId"
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.role.parentLabel',
              defaultMessage: 'Quyền cha',
            })}
            request={getRoleForSelect}
          />
        )}

        <label>
          <FormattedMessage
            id={'pages.searchTable.updateForm.role.selectRoleLabel'}
            defaultMessage="Chọn quyền hạn"
          />
        </label>
        {permsTree && permsTree.length > 0 && availablePermsTree && expandedKeys.length > 0 && (
          <Tree
            checkable
            selectable={false}
            defaultExpandedKeys={expandedKeys}
            defaultCheckedKeys={checkedList}
            treeData={permsTree}
            onCheck={onCheckPers}
            height={350}
          />
        )}
      </Form>
    </Modal>
  );
};

export default CreateUpdateForm;
