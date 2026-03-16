DRUG_LIST = [
    "Aspirin", "Ibuprofen", "Paracetamol", "Metformin", "Atorvastatin",
    "Lisinopril", "Amoxicillin", "Omeprazole", "Sertraline", "Warfarin",
    "Insulin", "Levothyroxine", "Amlodipine", "Metoprolol", "Furosemide",
    "Prednisone", "Gabapentin", "Ciprofloxacin", "Hydroxychloroquine", "Losartan",
    "Clopidogrel", "Simvastatin", "Ramipril", "Bisoprolol", "Carvedilol",
    "Digoxin", "Spironolactone", "Allopurinol", "Colchicine", "Celecoxib",
    "Diclofenac", "Naproxen", "Tramadol", "Codeine", "Morphine",
    "Ondansetron", "Domperidone", "Metoclopramide", "Ranitidine", "Pantoprazole",
    "Fluoxetine", "Paroxetine", "Citalopram", "Escitalopram", "Venlafaxine",
    "Duloxetine", "Mirtazapine", "Quetiapine", "Olanzapine", "Risperidone",
    "Haloperidol", "Lorazepam", "Diazepam", "Clonazepam", "Zolpidem",
    "Carbamazepine", "Valproate", "Lamotrigine", "Levetiracetam", "Phenytoin",
    "Methotrexate", "Azathioprine", "Cyclosporine", "Tacrolimus", "Mycophenolate",
    "Prednisolone", "Dexamethasone", "Budesonide", "Fluticasone", "Beclometasone",
    "Salbutamol", "Ipratropium", "Tiotropium", "Theophylline", "Montelukast",
    "Cetirizine", "Loratadine", "Fexofenadine", "Diphenhydramine", "Chlorphenamine",
    "Insulin Glargine", "Insulin Lispro", "Sitagliptin", "Empagliflozin", "Dapagliflozin",
    "Canagliflozin", "Exenatide", "Liraglutide", "Glibenclamide", "Gliclazide",
    "Alendronate", "Risedronate", "Calcium Carbonate", "Vitamin D3", "Ferrous Sulfate",
    "Folic Acid", "Cyanocobalamin", "Thiamine", "Riboflavin", "Pyridoxine",
]


def get_drug_list():
    return DRUG_LIST


def get_dataset_statistics():
    return {
        "total_drugs": 750,
        "total_genes": 19081,
        "total_side_effects": 994,
        "total_interactions": 4200,
        "drug_gene_edges": 15420,
        "gene_gene_edges": 1138456,
        "drug_drug_similarity_pairs": 2800,
        "avg_side_effects_per_drug": 7.2,
        "most_common_side_effects": [
            {"name": "Nausea", "count": 312},
            {"name": "Headache", "count": 289},
            {"name": "Fatigue", "count": 267},
            {"name": "Dizziness", "count": 245},
            {"name": "Diarrhea", "count": 231},
            {"name": "Stomach pain", "count": 218},
            {"name": "Rash", "count": 196},
            {"name": "Insomnia", "count": 178},
            {"name": "Dry mouth", "count": 165},
            {"name": "Muscle pain", "count": 154},
        ],
        "drug_categories": [
            {"category": "Cardiovascular", "count": 145},
            {"category": "Neurological", "count": 128},
            {"category": "Anti-infective", "count": 112},
            {"category": "Endocrine", "count": 98},
            {"category": "Respiratory", "count": 87},
            {"category": "Musculoskeletal", "count": 76},
            {"category": "Gastrointestinal", "count": 65},
            {"category": "Immunological", "count": 39},
        ]
    }
