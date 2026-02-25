<!--
- File name: ObligateModalTable.vue
-
- Program description:
- This component renders the table
- for the obligate, disburse, and
- check finance data
-->

<template>
  <v-data-table
    :headers="headers"
    :items="obligateArray"
    hide-default-footer
    hide-default-header
    disable-sort
    disable-pagination
    disable-filtering
    :group-by="groupBy"
    class="elevation-1"
  >
    <template
      v-slot:header="{ }"
    >
      <thead>
        <tr
          :style="{
            backgroundColor: '#EFEFEF'
          }"
        >
          <th
            v-for="(h, index) in headers"
            :key="`${h.value}-${index}`"
            :colspan="1"
          >
            <span class="black--text font-weight-bold">{{ h.text.toUpperCase() }}</span>
          </th>
        </tr>
      </thead>
    </template>
    <template
      v-if="model === 'addChecks'"
      v-slot:[`group`]="{items: contents}"
    >
      <tr :style="{backgroundColor: '#D3D3D3'}">
        <th
          :colspan="groupColSpan.dvNumber"
          class="my-0 font-weight-bold text-h6"
        >
          DV #: {{ contents[0].DVNumber }}
        </th>
        <th
          :colspan="groupColSpan.total"
          class="my-0 font-weight-bold"
        >
          Total: {{ formatNumberWithCommas(computeSubtotal(contents)) }}
        </th>
        <th
          :colspan="groupColSpan.total"
          class="my-0 font-weight-bold"
        >
          Total: {{ formatNumberWithCommas(computeSubtotal(contents, 'netAmount')) }}
        </th>
        <th
          :colspan="groupColSpan.date"
          class="my-0 font-weight-bold"
        >
          <DateField
            v-if="editGroup && contents[0].DVNumber === DVNumber"
            :date-value="date"
            is-clearable
            is-dense
            :is-outlined="false"
            :error-messages="genericError('date', 'Date')"
            @input="date = $event,onVuelidate('date')"
            @blur="onVuelidate('date')"
          />
          <span
            v-else
          >
            {{ contents[0].date }}
          </span>
        </th>
        <th
          :colspan="groupColSpan.checkNumber"
          class="my-0 font-weight-bold"
        >
          <v-text-field
            v-if="editGroup && contents[0].DVNumber === DVNumber"
            v-model="checkOrADANumber"
            class="mb-n7"
            label="Check/ADA #"
            outlined
            dense
            :error-messages="genericError('checkOrADANumber', 'Check/ADA #')"
            @blur="onVuelidate('checkOrADANumber')"
            @input="onVuelidate('checkOrADANumber')"
          />
          <span
            v-else
          >
            {{ contents[0].checkOrADANumber }}
          </span>
        </th>
        <th>
          <v-btn
            class="justify-center"
            icon
            :disabled="checkGroupIfEditable(contents)"
            @click="onGroupEdit(contents)"
          >
            <v-icon
              color="black"
            >
              mdi-pencil-box-outline
            </v-icon>
          </v-btn>
          <v-btn
            v-if="checkGroupIfEditable(contents)"
            class="justify-center"
            icon
            :disabled="$v.$invalid"
            @click="onGroupSave"
          >
            <v-icon
              color="black"
            >
              mdi-content-save
            </v-icon>
          </v-btn>
        </th>
      </tr>
      <template v-for="(orsGroup, orsGroupIndex) in groupByOrNumber(contents)">
        <tr
          :key="`${orsGroup[0].ORNumber}-${orsGroupIndex}`"
          :style="{backgroundColor: '#E8E9EB'}"
        >
          <th
            colspan="3"
            class="my-0 font-weight-bold"
          >
            ORS #: {{ orsGroup[0].ORNumber }}
          </th>
          <th
            colspan="1"
            class="my-0 font-weight-bold"
          >
            Total: {{ formatNumberWithCommas(computeTotalAmount(orsGroup, 'gross')) }}
          </th>
          <th
            colspan="4"
            class="my-0 font-weight-bold"
          >
            Total: {{ formatNumberWithCommas(computeTotalAmount(orsGroup, 'netAmount')) }}
          </th>
        </tr>
        <tr
          v-for="(orsItem, orsItemIndex) in orsGroup"
          :key="`${orsItem.name}-${orsGroupIndex}-${orsItemIndex}`"
        >
          <td :style="{ maxWidth: '200px' }">
            {{ orsItem.name }}
          </td>
          <td>
            {{ orsItem.particulars }}
          </td>
          <td>
            {{ orsItem.payee }}
          </td>
          <td>
            {{ formatNumberWithCommas(orsItem.gross) }}
          </td>
          <td>
            {{ formatNumberWithCommas(orsItem.netAmount) }}
          </td>
          <td colspan="2" />
          <td />
        </tr>
      </template>
    </template>
    <template
      v-slot:[`group.header`]="{items: contents}"
    >
      <th :colspan="groupColSpan.ors">
        <v-card-text class="my-0 font-weight-bold text-h6">
          ORS #: {{ contents[0].ORNumber }}
        </v-card-text>
      </th>
      <th :colspan="groupColSpan.total">
        <v-card-text class="my-0 ml-n5 font-weight-bold">
          Gross DV Amount: {{ formatNumberWithCommas(computeSubtotal(contents)) }}
        </v-card-text>
      </th>
      <th
        v-if="model === 'addDisbursement'"
        :colspan="3"
      >
        <span>
          <v-tooltip
            v-if="checkGroupIfEditable(contents)"
            :value="checkGroupIfEditable(contents) && DVNumber"
            top
          >
            <template v-slot:activator="{ attrs }">
              <v-text-field
                v-model="DVNumber"
                class="mb-n7"
                label="DV #"
                :disabled="model !== 'addDisbursement'"
                outlined
                dense
                :error-messages="genericError('DVNumber', 'DV #')"
                v-bind="attrs"
                @blur="onVuelidate('DVNumber')"
                @input="onVuelidate('DVNumber')"
              />
            </template>
            <span>{{ DVNumber }}</span>
          </v-tooltip>
          <v-card-text
            v-else
            class="my-0 font-weight-bold text-h6"
          >
            DV #: {{ contents[0].DVNumber || 'N/A' }}
          </v-card-text>
        </span>
      </th>
      <th
        v-if="model === 'addDisbursement'"
        :colspan="5"
      >
        <span>
          <v-card-text class="my-0 ml-n5 font-weight-bold text-right">
            Net DV Amount: {{ formatNumberWithCommas(computeTotalAmount(contents, 'netAmount')) }}
          </v-card-text>
        </span>
      </th>
      <th
        v-if="model === 'addChecks'"
        :colspan="1"
      >
        <span>
          <v-text-field
            v-if="checkGroupIfEditable(contents)"
            v-model="checkOrADANumber"
            :disabled="model !== 'addChecks'"
            class="mb-n7"
            outlined
            label="Check/ADA #"
            dense
            :error-messages="genericError('checkOrADANumber', 'Check/ADA #')"
            @blur="onVuelidate('checkOrADANumber')"
            @input="onVuelidate('checkOrADANumber')"
          />
          <v-card-text
            v-else
            class="my-0 font-weight-bold"
          >
            Check/ADA #: {{ contents[0].checkOrADANumber || 'N/A' }}
          </v-card-text>
        </span>
      </th>
      <th :colspan="model === 'addDisbursement' ? 4 : 1">
        <v-col
          class="d-flex flex-row ml-n3"
        >
          <v-btn
            class="justify-center"
            icon
            :disabled="checkGroupIfEditable(contents)"
            @click="onGroupEdit(contents)"
          >
            <v-icon
              color="black"
            >
              mdi-pencil-box-outline
            </v-icon>
          </v-btn>
          <v-btn
            v-if="checkGroupIfEditable(contents)"
            class="justify-center"
            icon
            :disabled="$v.$invalid"
            @click="onGroupSave"
          >
            <v-icon
              color="black"
            >
              mdi-content-save
            </v-icon>
          </v-btn>
        </v-col>
      </th>
    </template>

    <template v-slot:[`item.itemType`]="{ item }">
      <td :style="{ maxWidth: '200px' }">
        {{ `${item.itemCategory} (${item.itemType})` }}
      </td>
    </template>
    <template v-slot:[`item.name`]="{ item }">
      <td :style="{ maxWidth: '200px' }">
        {{ `${item.name} (${item.name})` }}
      </td>
    </template>
    <template v-slot:[`item.actions`]="{ item, index: itemIndex }">
      <div
        class="d-flex flex-row"
      >
        <v-btn
          v-if="model === 'obligate'"
          :disabled="isEditable(item)"
          class="justify-center"
          icon
          @click.stop="onDeleteItem(itemIndex)"
        >
          <v-icon
            color="black"
          >
            mdi-trash-can-outline
          </v-icon>
        </v-btn>
        <v-btn
          class="justify-center"
          :disabled="isEditable(item)"
          icon
          @click.stop="onEditItem(item)"
        >
          <v-icon
            color="black"
          >
            mdi-pencil-box-outline
          </v-icon>
        </v-btn>
        <v-btn
          v-if="isEditable(item)"
          class="justify-center"
          icon
          :disabled="$v.$invalid"
          @click.stop="onSaveItem"
        >
          <v-icon
            color="black"
          >
            mdi-content-save
          </v-icon>
        </v-btn>
      </div>
    </template>
    <template v-slot:[`item.supplier`]="{ item }">
      <v-combobox
        v-if="isEditable(item)"
        v-model.trim="supplier"
        dense
        :items="supplierItems"
        :error-messages="genericError('supplier', 'Supplier')"
        @keyup="comboBoxInputHandler"
        @blur="onVuelidate('supplier')"
        @input="onVuelidate('supplier')"
      />
      <span
        v-else
      >
        {{ typeof item.supplier === 'string' ? item.supplier : item.supplier.name }}
      </span>
    </template>
    <template v-slot:[`item.quantity`]="{ item }">
      <TextFieldMoney
        v-if="isEditable(item)"
        v-model="quantity"
        class="required-field"
        :options="{
          locale: 'en-US',
          precision: 2,
          length: 12
        }"
        :dense="true"
        :error-messages="genericError('quantity', 'Obligated Amount')"
        @input="onVuelidate('quantity')"
      />
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.quantity) }}
      </span>
    </template>
    <template v-slot:[`item.unit`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="unit"
        dense
        :error-messages="genericError('unit', 'Unit')"
        @blur="onVuelidate('unit')"
        @input="onVuelidate('unit')"
      />
      <span
        v-else
      >
        {{ item.unit }}
      </span>
    </template>
    <template v-slot:[`item.obligationDate`]="{ item }">
      <DateField
        v-if="isEditable(item)"
        :date-value="obligationDate"
        is-clearable
        is-dense
        :is-outlined="false"
        :error-messages="genericError('obligationDate', 'Obligation Date')"
        @input="obligationDate = $event,onVuelidate('obligationDate')"
        @blur="onVuelidate('obligationDate')"
      />
      <span
        v-else
      >
        {{ item.obligationDate }}
      </span>
    </template>

    <template v-slot:[`item.ORNumber`]="{ item }">
      <v-tooltip
        v-if="isEditable(item)"
        :value="isEditable(item) && ORNumber"
        top
      >
        <template v-slot:activator="{ attrs }">
          <v-text-field
            v-model="ORNumber"
            :disabled="model !== 'obligate'"
            dense
            :error-messages="genericError('ORNumber', 'OR #')"
            v-bind="attrs"
            @blur="onVuelidate('ORNumber')"
            @input="onVuelidate('ORNumber')"
          />
        </template>
        <span>{{ ORNumber }}</span>
      </v-tooltip>
      <span
        v-else
        class="text-h6"
      >
        {{ item.ORNumber }}
      </span>
    </template>

    <template v-slot:[`item.obligatedAmount`]="{ item }">
      <TextFieldMoney
        v-if="isEditable(item)"
        v-model="obligatedAmount"
        class="required-field"
        :options="{
          locale: 'en-US',
          precision: 2,
          length: 12
        }"
        :dense="true"
        :error-messages="genericError('obligatedAmount', 'Obligated Amount')"
        @input="onVuelidate('obligatedAmount')"
      />
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.obligatedAmount) }}
      </span>
    </template>
    <template v-slot:[`item.particulars`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="particulars"
        :disabled="model !== 'obligate'"
        dense
        :error-messages="genericError('particulars', 'Particulars')"
        @blur="onVuelidate('particulars')"
        @input="onVuelidate('particulars')"
      />
      <span
        v-else
      >
        {{ item.particulars }}
      </span>
    </template>
    <template v-slot:[`item.payee`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="payee"
        dense
        :disabled="model !== 'obligate'"
        :loading="false"
        :error-messages="genericError('payee', 'Payee')"
        @blur="onVuelidate('payee')"
        @input="onVuelidate('payee')"
      />
      <span
        v-else
      >
        {{ item.payee }}
      </span>
    </template>
    <template v-slot:[`item.gross`]="{ item }">
      <v-tooltip
        v-if="isEditable(item)"
        :value="isEditable(item) && gross"
        top
      >
        <template v-slot:activator="{ attrs }">
          <TextFieldMoney
            v-model="gross"
            class="required-field"
            :options="{
              locale: 'en-US',
              precision: 2,
              length: 12
            }"
            v-bind="attrs"
            :dense="true"
            :error-messages="genericError('gross', 'Gross')"
            @input="onVuelidate('gross')"
          />
        </template>
        <span>{{ gross ? formatNumberWithCommas(gross) : '' }}</span>
      </v-tooltip>
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.gross) }}
      </span>
    </template><template v-slot:[`item.unpaidObligation`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="unpaidObligation"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ formatNumberWithCommas(parseFloat(item.unpaidObligation)) }}
      </span>
    </template>
    <template v-slot:[`item.taxableAmount`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="taxableAmount"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.taxableAmount) }}
      </span>
    </template>
    <template v-slot:[`item.isTaxable`]="{ item }">
      <v-select
        v-if="isEditable(item)"
        v-model="isTaxable"
        :items="isTaxableItems"
        dense
        @change="isTaxableHandler()"
      />
      <span
        v-else
      >
        {{ item.isTaxable ? 'Taxable' : 'Non-Taxable' }}
      </span>
    </template>
    <template v-slot:[`item.isVatable`]="{ item }">
      <v-select
        v-if="isEditable(item)"
        v-model="isVatable"
        :items="isVatableitems"
        dense
        :disabled="!isTaxable"
        @change="getTaxes()"
      />
      <span
        v-else
      >
        {{ item.isTaxable ? (item.isVatable ? 'VAT' : 'Non-VAT') : '---' }}
      </span>
    </template>
    <template v-slot:[`item.ewt`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="ewt"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ item.isTaxable ? formatNumberWithCommas(item.ewt) : '---' }}
      </span>
    </template>
    <template v-slot:[`item.cvat`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="cvat"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ item.isTaxable ? formatNumberWithCommas(item.cvat) : '---' }}
      </span>
    </template>
    <template v-slot:[`item.pcv`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="pcv"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ item.isTaxable ? formatNumberWithCommas(item.pcv) : '---' }}
      </span>
    </template>
    <template v-slot:[`item.taxPercentage`]="{ item }">
      <template v-if="isEditable(item)">
        <div class="d-flex flex-column">
          <v-select
            v-model="taxPercentageLabel"
            clearable
            dense
            :items="taxPercentageSelection"
            :class="`py-1 ${taxPercentageLabel === 'Other' && 'mb-n7'}`"
            :disabled="!isTaxable"
            @change="taxSelectionHandler"
          />
          <v-text-field
            v-if="taxPercentageLabel === 'Other'"
            v-model="taxPercentage"
            class="py-1"
            hint="Percentage"
            :disabled="!isTaxable"
            persistent-hint
            dense
          />
        </div>
      </template>
      <span
        v-else
      >
        {{ item.isTaxable ? `${item.taxPercentage}%` : '---' }}
      </span>
    </template>
    <template v-slot:[`item.pcvTaxPercentage`]="{ item }">
      <template v-if="isEditable(item)">
        <div class="d-flex flex-column">
          <v-select
            v-model="pcvTaxPercentageLabel"
            clearable
            dense
            :disabled="isVatable || !isTaxable"
            :items="pcvTaxPercentageSelection"
            :class="`py-1 ${pcvTaxPercentageLabel === 'Other' && 'mb-n7'}`"
            @change="pcvTaxPercentageHandler"
          />
          <v-text-field
            v-if="pcvTaxPercentageLabel === 'Other'"
            v-model="pcvTaxPercentage"
            :disabled="isVatable || !isTaxable"
            class="py-1"
            hint="Percentage"
            persistent-hint
            dense
          />
        </div>
      </template>
      <span
        v-else
      >
        {{ item.isTaxable ? `${item.pcvTaxPercentage}%` : '---' }}
      </span>
    </template>
    <template v-slot:[`item.taxAmount`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        v-model="taxAmount"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ item.isTaxable ? formatNumberWithCommas(item.taxAmount) : '---' }}
      </span>
    </template>
    <template v-slot:[`item.LDOtherDeduction`]="{ item }">
      <v-tooltip
        v-if="isEditable(item)"
        :value="isEditable(item) && LDOtherDeduction"
        top
      >
        <template v-slot:activator="{ attrs }">
          <TextFieldMoney
            v-model="LDOtherDeduction"
            class="required-field"
            :options="{
              locale: 'en-US',
              precision: 2,
              length: 12
            }"
            v-bind="attrs"
            :dense="true"
            :error-messages="genericError('LDOtherDeduction', 'LD Other Deduction')"
            @input="onVuelidate('LDOtherDeduction')"
          />
        </template>
        <span>{{ LDOtherDeduction ? formatNumberWithCommas(LDOtherDeduction) : '' }}</span>
      </v-tooltip>
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.LDOtherDeduction) }}
      </span>
    </template>
    <template v-slot:[`item.netAmount`]="{ item }">
      <v-text-field
        v-if="isEditable(item)"
        :value="netAmount"
        dense
        disabled
      />
      <span
        v-else
      >
        {{ formatNumberWithCommas(item.netAmount) }}
      </span>
    </template>
    <template v-slot:[`item.date`]="{ item }">
      <DateField
        v-if="isEditable(item)"
        :date-value="date"
        is-clearable
        is-dense
        :is-outlined="false"
        :error-messages="genericError('date', 'Date')"
        @input="date = $event,onVuelidate('date')"
        @blur="onVuelidate('date')"
      />
      <span
        v-else
      >
        {{ item.date }}
      </span>
    </template>
  </v-data-table>
</template>

<script>
import _ from 'lodash'
import { mapFields } from 'vuex-map-fields'
import { validationMixin, validationErrors } from '@/utils/validations'
import { formatNumberWithCommas, stripCommas } from '@/utils/helpers'
import financeValidations from '../validations/finance'
import DateField from '../../../components/etc/DateField.vue'
import TextFieldMoney from '@/features/ProjectDetails/components/TextFieldMoney.vue'

export default {
  name: 'ObligateModalTable',
  components: {
    DateField,
    TextFieldMoney
  },
  mixins: [
    validationMixin
  ],
  data: () => ({
    quantity: '',
    unit: '',
    supplier: '',
    itemCategory: '',
    obligationDate: '',
    obligatedAmount: '',
    ORNumber: '',
    particulars: '',
    payee: '',
    isVatable: false,
    isTaxable: false,
    DVNumber: '',
    gross: '',
    taxPercentage: '',
    pcvTaxPercentage: '',
    unpaidObligation: '',
    taxAmount: '',
    taxableAmount: '',
    LDOtherDeduction: '',
    checkOrADANumber: '',
    ewt: '',
    cvat: '',
    pcv: '',
    date: '',
    taxPercentageLabel: '',
    pcvTaxPercentageLabel: ''
  }),
  computed: {
    ...validationErrors,
    ...mapFields('finance', {
      isAddEditModalOpened: 'isAddEditModalOpened',
      obligateArray: 'obligateArray',
      supplierItems: 'supplierItems',
      itemTypeItems: 'itemTypeItems',
      editId: 'editId',
      editGroup: 'editGroup',
      model: 'model',
      _id: '_id'
    }),
    groupColSpan () {
      const colSpanSelection = {
        obligate: { ors: 6, total: 3 },
        addDisbursement: { ors: 3, total: 5 },
        addChecks: { dvNumber: 3, total: 1, date: 1, checkNumber: 1 }
      }
      return colSpanSelection[`${this.model}`] || colSpanSelection.obligate
    },
    headers () {
      const budgetHeaders = [
        { text: 'Quantity', value: 'quantity' },
        { text: 'Unit', value: 'unit' },
        { text: 'Supplier', value: 'supplier' },
        { text: 'Date', value: 'obligationDate' },
        { text: 'ORS #', value: 'ORNumber' },
        { text: 'Obligated Amount', value: 'obligatedAmount' },
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' }
      ]

      const accountingHeaders = [
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' },
        { text: 'Gross', value: 'gross' },
        { text: 'Unpaid Obligation', value: 'unpaidObligation' },
        { text: 'Taxable/Non-Taxable', value: 'isTaxable' },
        { text: 'Taxable Amount', value: 'taxableAmount' },
        { text: 'VAT/NON VAT', value: 'isVatable' },
        { text: 'CVAT Amount', value: 'cvat' },
        { text: 'Tax Rate', value: 'pcvTaxPercentage' },
        { text: 'PCT Amount', value: 'pcv' },
        { text: 'Tax Rate', value: 'taxPercentage' },
        { text: 'EWT Amount', value: 'ewt' },
        { text: 'Tax Amount', value: 'taxAmount' },
        { text: 'LD Other Deduction', value: 'LDOtherDeduction' },
        { text: 'Net Amount', value: 'netAmount' }
      ]

      const cashierHeaders = [
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' },
        { text: 'Gross Amount Paid', value: 'gross' },
        { text: 'Net Amount Paid', value: 'netAmount' },
        { text: 'Date', value: 'date' },
        { text: 'Check/ADA #', value: 'checkOrADANumber' }
      ]

      const headersOptions = {
        obligate: budgetHeaders,
        addDisbursement: accountingHeaders,
        addChecks: cashierHeaders,
        default: budgetHeaders
      }

      const commonHeaders = [
        { text: 'Item Category', value: 'itemType' },
        { text: 'Name', value: 'name' }
      ]

      if (this.model === 'addChecks') {
        commonHeaders.shift()
      }

      return [
        ...commonHeaders,
        ...(headersOptions[`${this.model}`] || headersOptions.default),
        { text: 'Actions', value: 'actions' }
      ]
    },
    netAmount () {
      const computedValue = parseFloat(this.gross || 0) - parseFloat(this.taxAmount || 0) - parseFloat(this.LDOtherDeduction || 0)
      return parseFloat(computedValue).toFixed(2)
    },
    pcvTaxPercentageSelection () {
      return [
        '1%',
        '3%',
        'Other'
      ]
    },
    taxPercentageSelection () {
      return [
        '1%',
        '2%',
        '5%',
        '10%',
        '20%',
        'Other'
      ]
    },
    isVatableitems () {
      return [
        { text: 'VAT', value: true },
        { text: 'Non-VAT', value: false }
      ]
    },
    isTaxableItems () {
      return [
        { text: 'Taxable', value: true },
        { text: 'Non-Taxable', value: false }
      ]
    },
    groupBy () {
      switch (this.model) {
        case 'obligate':
          return []
        case 'addChecks':
          return ['DVNumber']
        default:
          return ['ORNumber']
      }
    }
  },
  watch: {
    editId (val) {
      if (val) {
        const { taxPercentage = 0, pcvTaxPercentage = 0 } = this
        const taxPercentageValues = {
          1: '1%',
          2: '2%',
          5: '5%',
          10: '10%',
          20: '20%'
        }

        const pcvTaxPercentageValues = {
          1: '1%',
          3: '3%'
        }

        this.taxPercentageLabel = Object.keys(taxPercentageValues).includes(taxPercentage.toString())
          ? taxPercentageValues[`${taxPercentage}`]
          : 'Other'

        this.pcvTaxPercentageLabel = Object.keys(pcvTaxPercentageValues).includes(pcvTaxPercentage.toString())
          ? pcvTaxPercentageValues[`${pcvTaxPercentage}`]
          : 'Other'
      }
    },
    taxPercentage (val) {
      this.getTaxes()
    },
    pcvTaxPercentage (val) {
      this.getTaxes()
    }
  },
  created () {
    // watch multiple fields
    this.$watch(vm => {
      const { taxPercentageLabel, taxPercentage, pcvTaxPercentageLabel, pcvTaxPercentage, gross } = vm
      return [taxPercentageLabel, taxPercentage, pcvTaxPercentageLabel, pcvTaxPercentage, gross].join()
    }, (newVal) => {
      if (newVal) {
        this.taxPercentageHandler()
        this.pcvTaxPercentageHandler()
      }
    })
  },
  methods: {
    formatNumberWithCommas,
    checkGroupIfEditable (contents) {
      return this.editGroup === contents[0].ORNumber
    },
    computeSubtotal (contents, particulars = 'gross') {
      return contents.reduce((acc, curr) => {
        const computedValueOptions = {
          obligate: curr.obligatedAmount,
          addDisbursement: curr.gross,
          addChecks: curr[`${particulars}`]
        }
        const computedValue = this.model ? computedValueOptions[`${this.model}`] : curr.obligatedAmount
        return acc + (parseFloat(computedValue) || 0)
      }, 0)
    },
    computeTotalAmount (contents, particular) {
      return contents.reduce((acc, curr) => {
        return acc + (parseFloat(curr[`${particular}`]) || 0)
      }, 0)
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    comboBoxInputHandler: _.debounce(function (e) {
      this.supplier = e.target.value.trim()
    }, 200),
    onGroupEdit (content) {
      this.editId = ''
      this.DVNumber = content[0].DVNumber
      this.checkOrADANumber = content[0].checkOrADANumber
      this.date = content[0].date
      this.editGroup = content[0].ORNumber
      this.$v.$touch()
    },
    onGroupSave () {
      const isPayment = this.model === 'addChecks'
      this.obligateArray = this.obligateArray.map((obligateItem) => {
        if (isPayment) {
          return obligateItem.DVNumber === this.DVNumber
            ? { ...obligateItem, checkOrADANumber: this.checkOrADANumber, date: this.date }
            : obligateItem
        } else {
          return obligateItem.ORNumber === this.editGroup
            ? { ...obligateItem, DVNumber: this.DVNumber, checkOrADANumber: this.checkOrADANumber, date: this.date }
            : obligateItem
        }
      })
      this.editGroup = ''
    },
    onDeleteItem (index) {
      this.obligateArray.splice(index, 1)
    },
    onInputDecimal ($event, name) {
      const value = stripCommas($event.target.value)
      const arr = value.toString().split('')
      const foundIndexDecimal = arr.findIndex(val => val === '.')

      if ((foundIndexDecimal === -1) && value) {
        this[`${name}`] = parseInt(value.substring(0, 10), 10)
        this.onVuelidate(name)
        return
      }

      if (
        (foundIndexDecimal > -1) &&
        (arr.length - foundIndexDecimal - 1) > 2
      ) {
        this[`${name}`] = parseFloat(value, 10).toFixed(2)
        $event.preventDefault()
        this.onVuelidate(name)
        return
      }

      this[`${name}`] = value
      this.onVuelidate(name)
    },
    onSaveItem () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        const values = Object.keys(this.$data)
        const selectedItem = this.obligateArray.find(item => item.tempId === this.editId || item._id === this.editId)

        for (const value of values) {
          switch (value) {
            case 'unpaidObligation':
              selectedItem.unpaidObligation = parseFloat(parseFloat(this.obligatedAmount || 0) - parseFloat(this.gross || 0)).toFixed(2)
              break

            default:
              selectedItem[`${value}`] = this.$data[`${value}`]
              break
          }
        }
        selectedItem.netAmount = this.netAmount

        this.editId = ''
      }
    },
    onEditItem ({ _id, tempId }) {
      this.editGroup = ''
      this.editId = tempId || _id
      const values = Object.keys(this.$data)
      const selectedItem = this.obligateArray.find(item => item.tempId === this.editId || item._id === this.editId)

      for (const value of values) {
        this[`${value}`] = selectedItem[`${value}`]
      }

      this.$v.$touch()
    },
    getSupplierItem (supplier) {
      return this.supplierItems.find(item => item.name === supplier)
    },
    isEditable (item) {
      return (item.tempId && this.editId === item.tempId) || this.editId === item._id
    },
    taxSelectionHandler (val) {
      if (val === 'Other') {
        this.taxPercentage = 0
      }
    },
    isTaxableHandler () {
      if (this.isTaxable === false) {
        this.isVatable = false
        this.taxPercentage = 0
        this.pcvTaxPercentage = 0
        this.ewt = 0
        this.cvat = 0
        this.pcv = 0
        this.taxAmount = 0
        this.taxableAmount = 0
        this.taxPercentageLabel = 'Other'
        this.pcvTaxPercentageLabel = 'Other'
      } else {
        this.getTaxes()
      }
    },
    getTaxes () {
      if (this.isVatable) {
        this.pcvTaxPercentageLabel = 'Other'
        this.pcvTaxPercentage = 0
      }

      const grossAmount = this.gross || 0
      const taxPercentage = (this.taxPercentage || 0) / 100
      const pcvTaxPercentage = (this.pcvTaxPercentage || 0) / 100

      this.ewt = this.isVatable
        ? parseFloat(parseFloat(grossAmount / 1.12) * parseFloat(taxPercentage)).toFixed(2)
        : parseFloat(parseFloat(grossAmount) * parseFloat(taxPercentage)).toFixed(2)

      this.cvat = this.isVatable ? parseFloat(parseFloat(grossAmount / 1.12) * 0.05).toFixed(2) : 0
      this.pcv = this.isVatable ? 0 : parseFloat(parseFloat(grossAmount) * parseFloat(pcvTaxPercentage)).toFixed(2)

      this.taxAmount = parseFloat(parseFloat(this.ewt) + parseFloat(this.cvat) + parseFloat(this.pcv)).toFixed(2)
      this.taxableAmount = this.isTaxable
        ? this.itemCategory === 'Goods' && this.isVatable
          ? parseFloat(grossAmount / 1.12).toFixed(2)
          : parseFloat(grossAmount).toFixed(2)
        : 0
    },
    taxPercentageHandler () {
      const { taxPercentage, taxPercentageLabel } = this
      const container = {
        '1%': 1,
        '2%': 2,
        '5%': 5,
        '10%': 10,
        '20%': 20,
        Other: taxPercentage
      }

      if (taxPercentageLabel) {
        this.taxPercentage = container[`${taxPercentageLabel}`]
      } else {
        this.taxAmount = null
      }
    },
    pcvTaxPercentageHandler () {
      const { pcvTaxPercentage, pcvTaxPercentageLabel } = this
      const container = {
        '1%': 1,
        '3%': 3,
        Other: pcvTaxPercentage
      }

      if (pcvTaxPercentageLabel) {
        this.pcvTaxPercentage = container[`${pcvTaxPercentageLabel}`]
      }
    },
    groupByOrNumber (items) {
      return Object.groupBy(items, ({ ORNumber }) => ORNumber)
    }
  },
  validations () {
    const {
      quantity,
      unit,
      supplier,
      obligationDate,
      obligatedAmount,
      ORNumber,
      particulars,
      payee,
      DVNumber,
      taxPercentage,
      gross,
      LDOtherDeduction,
      checkOrADANumber,
      date
    } = financeValidations(this)
    return {
      quantity,
      unit,
      supplier,
      obligationDate,
      obligatedAmount,
      ORNumber,
      particulars,
      payee,
      DVNumber,
      taxPercentage,
      gross,
      LDOtherDeduction,
      checkOrADANumber,
      date
    }
  }
}
</script>
