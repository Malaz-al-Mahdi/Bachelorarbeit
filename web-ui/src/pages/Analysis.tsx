// @author Malaz al Mahdi

import { Link } from "react-router-dom";
import { useState } from "react";

export default function Analysis() {
  const [expandedSections, setExpandedSections] = useState({
    overview: false,
    steps: false,
    technical: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-serif font-semibold text-gray-800 mb-4">NeuroScan Analysis</h1>
          <p className="text-xl text-gray-600">Brain MRI Analysis for Stroke Detection</p>
        </div>

        <section className="mb-12 bg-white rounded-lg shadow-lg">
          <button
            onClick={() => toggleSection('overview')}
            className="w-full p-8 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <h2 className="text-3xl font-semibold text-gray-800">Analysis Overview</h2>
            <div className="text-2xl text-gray-500">
              {expandedSections.overview ? '−' : '+'}
            </div>
          </button>
          {expandedSections.overview && (
            <div className="px-12 pb-12">
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-xl font-semibold text-blue-600 mb-4">What We Analyze</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Brain MRI scans (NIfTI format)</li>
                    <li>• Stroke detection and classification</li>
                    <li>• Lesion identification and localization</li>
                    <li>• Treatment recommendations</li>
                    <li>• Severity assessment</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-green-600 mb-4">Key Features</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Real-time analysis in seconds</li>
                    <li>• High accuracy models</li>
                    <li>• Visual lesion marking</li>
                    <li>• Professional medical reports</li>
                    <li>• TOAST classification system</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="mb-12 bg-white rounded-lg shadow-lg">
          <button
            onClick={() => toggleSection('steps')}
            className="w-full p-8 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <h2 className="text-3xl font-semibold text-gray-800">Step-by-Step Analysis Process</h2>
            <div className="text-2xl text-gray-500">
              {expandedSections.steps ? '−' : '+'}
            </div>
          </button>
          {expandedSections.steps && (
            <div className="px-12 pb-12">
          
          <div className="space-y-12">
            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                1
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Image Upload & Preprocessing</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">When you upload a brain MRI scan:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>File validation ensures only .nii/.nii.gz formats are accepted</li>
                    <li>NIfTI reader extracts the 3D brain image data</li>
                    <li>Middle slice is automatically selected for visualization</li>
                    <li>Image is converted to grayscale and normalized</li>
                    <li>Data is prepared for model input</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                2
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Feature Extraction</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">The system processes the brain image:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Non-zero voxels are extracted from the 3D brain volume</li>
                    <li>Data is flattened into a 1D feature vector</li>
                    <li>Vector is padded or truncated to match model requirements</li>
                    <li>Principal Component Analysis (PCA) reduces dimensionality</li>
                    <li>Features are normalized for optimal model performance</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                3
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Primary Diagnosis Classification</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">Our main model determines the stroke type:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Random Forest classifier analyzes the extracted features</li>
                    <li>Probability scores are calculated for each diagnosis class</li>
                    <li>Primary diagnosis: Ischemic Stroke, Hemorrhagic Stroke, or Normal</li>
                    <li>Confidence level indicates model certainty (0-100%)</li>
                    <li>Severity assessment based on feature distance in PCA space</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                4
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Illness Detection & Analysis</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">The system analyzes the brain image to detect specific illnesses:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>Pattern Recognition:</strong> Scans the entire brain image for abnormal patterns</li>
                    <li><strong>Feature Comparison:</strong> Compares image features against trained models for different stroke types</li>
                    <li><strong>Statistical Analysis:</strong> Uses algorithms to identify deviations from normal brain tissue</li>
                    <li><strong>Multi-layer Processing:</strong> Analyzes different brain regions and tissue types simultaneously</li>
                    <li><strong>Confidence Scoring:</strong> Assigns probability scores to each detected abnormality</li>
                    <li><strong>Differential Diagnosis:</strong> Considers multiple possible conditions and ranks them by likelihood</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                5
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Subtype Classification (TOAST System)</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">For ischemic strokes, we identify the specific subtype:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>LAA:</strong> Large-artery atherosclerosis</li>
                    <li><strong>CE:</strong> Cardioembolic stroke</li>
                    <li><strong>SVO:</strong> Small-vessel occlusion</li>
                    <li><strong>CR:</strong> Cryptogenic stroke</li>
                    <li><strong>OE:</strong> Other etiology</li>
                  </ul>
                  <p className="text-gray-600 mt-2">Each subtype has different treatment implications and prognosis.</p>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                6
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Lesion Detection & Localization</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">The system identifies and marks pathological areas:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Lesion detection algorithm scans the brain image</li>
                    <li>Pathological areas are identified based on diagnosis type</li>
                    <li>Coordinates are calculated as percentages of image dimensions</li>
                    <li>Lesion type is classified (ischemic, hemorrhagic, other)</li>
                    <li>Confidence scores are assigned to each detected lesion</li>
                    <li>Visual markers are placed on the brain image</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                7
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Treatment Recommendations</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">The system provides evidence-based treatment suggestions:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>Thrombolysis suitability:</strong> Based on stroke type and severity</li>
                    <li><strong>Thrombectomy recommendation:</strong> For severe ischemic strokes</li>
                    <li>Treatment decisions consider time windows and contraindications</li>
                    <li>Recommendations follow current medical guidelines</li>
                    <li>Severity levels: mild, moderate, severe</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-8">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                8
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Report Generation</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 mb-3">Comprehensive medical report is created:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Professional PDF report with all findings</li>
                    <li>Brain image with marked lesion locations</li>
                    <li>Detailed diagnosis and confidence levels</li>
                    <li>Treatment recommendations and follow-up care</li>
                    <li>Differential diagnosis with probability scores</li>
                    <li>Medical-grade formatting and terminology</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
            </div>
          )}
        </section>

        <section className="mb-12 bg-white rounded-lg shadow-lg">
          <button
            onClick={() => toggleSection('technical')}
            className="w-full p-8 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <h2 className="text-3xl font-semibold text-gray-800">Technical Implementation</h2>
            <div className="text-2xl text-gray-500">
              {expandedSections.technical ? '−' : '+'}
            </div>
          </button>
          {expandedSections.technical && (
            <div className="px-12 pb-12">
          
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xl font-semibold text-purple-600 mb-4">Models Used</h3>
              <ul className="space-y-2 text-gray-700">
                <li><strong>Primary Classification:</strong> Random Forest with PCA</li>
                <li><strong>Subtype Classification:</strong> Random Forest with PCA</li>
                <li><strong>Feature Extraction:</strong> Principal Component Analysis</li>
                <li><strong>Lesion Detection:</strong> Rule-based algorithm</li>
                <li><strong>Severity Assessment:</strong> Distance-based heuristics</li>
              </ul>
              
              <h4 className="text-lg font-semibold text-purple-500 mb-3 mt-6">How Illness Detection Works</h4>
              <ul className="space-y-2 text-gray-700">
                <li><strong>Pattern Learning:</strong> Trained on thousands of brain scans with known conditions</li>
                <li><strong>Feature Comparison:</strong> Compares new images against learned patterns of normal vs. abnormal tissue</li>
                <li><strong>Statistical Analysis:</strong> Uses probability models to identify deviations from healthy brain patterns</li>
                <li><strong>Multi-dimensional Analysis:</strong> Examines texture, density, and spatial relationships in brain tissue</li>
                <li><strong>Confidence Scoring:</strong> Provides probability percentages for each detected condition</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-orange-600 mb-4">Data Processing</h3>
              <ul className="space-y-2 text-gray-700">
                <li><strong>Input Format:</strong> NIfTI (.nii, .nii.gz)</li>
                <li><strong>Image Processing:</strong> 3D to 2D slice extraction</li>
                <li><strong>Normalization:</strong> Min-max scaling</li>
                <li><strong>Feature Vector:</strong> Flattened voxel data</li>
                <li><strong>Dimensionality:</strong> PCA-reduced features</li>
              </ul>
            </div>
          </div>
          </div>
          )}
        </section>

        <div className="text-center">
      <Link
        to="/"
            className="inline-block px-8 py-4 bg-[#173153] text-white text-lg font-semibold rounded-lg hover:bg-[#1a3d5f] transition-colors shadow-lg"
      >
            Start Analysis Now
      </Link>
        </div>
        </div>
      </div>
    );
  }
